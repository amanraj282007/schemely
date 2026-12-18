"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Mic, RotateCcw, Search, Square } from "lucide-react";
import type { Category, Page } from "@/lib/api";
import { converseAssistant } from "@/lib/voice-api";
import { SchemeCard } from "@/components/catalog";
import { EmptyState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n-provider";
import { localizeState } from "@/lib/i18n/schemes-hi";
import { StaggerGrid, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/utils";

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function ExplorerView({
  categories,
  states,
  listing,
  totalCatalog,
  usingFallback = false,
  initialParams,
}: {
  categories: Category[];
  states: string[];
  listing: Page;
  totalCatalog: number;
  usingFallback?: boolean;
  initialParams: {
    q: string;
    category: string;
    state: string;
    level: string;
    sort: string;
    page: number;
  };
}) {
  const router = useRouter();
  const { locale, bcp47, t } = useI18n();
  const [searchValue, setSearchValue] = useState(initialParams.q);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const filterFormRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    setSearchValue(initialParams.q);
  }, [initialParams.q]);

  const filterFormKey = [
    initialParams.q,
    initialParams.category,
    initialParams.state,
    initialParams.level,
    initialParams.sort,
  ].join("|");

  function submitLiveFilters() {
    if (!filterFormRef.current) return;
    const fd = new FormData(filterFormRef.current);
    const sp = new URLSearchParams();
    for (const key of ["q", "category", "state", "level", "sort"] as const) {
      const val = String(fd.get(key) || "").trim();
      if (val && !(key === "sort" && val === "featured")) sp.set(key, val);
    }
    const qs = sp.toString();
    router.push(qs ? `/schemes?${qs}` : "/schemes");
  }

  const pages = Math.max(1, Math.ceil(listing.total / listing.page_size));
  const currentPage = Math.min(initialParams.page, pages);
  const hasFilters = Boolean(
    initialParams.q ||
      initialParams.category ||
      initialParams.state ||
      initialParams.level
  );

  function buildPageHref(targetPage: number) {
    const sp = new URLSearchParams();
    if (initialParams.q) sp.set("q", initialParams.q);
    if (initialParams.category) sp.set("category", initialParams.category);
    if (initialParams.state) sp.set("state", initialParams.state);
    if (initialParams.level) sp.set("level", initialParams.level);
    sp.set("sort", initialParams.sort);
    sp.set("page", String(targetPage));
    return "/schemes?" + sp.toString();
  }

  async function applySpokenQuery(spoken: string) {
    const trimmed = spoken.trim();
    if (!trimmed) return;
    setSearchValue(trimmed);

    try {
      const res = await converseAssistant({
        message: trimmed,
        language: locale,
        profile: {},
        confirmed: false,
        history: [],
      });
      if (res.search_filters) {
        const sp = new URLSearchParams();
        if (res.search_filters.q) sp.set("q", res.search_filters.q);
        if (res.search_filters.category) sp.set("category", res.search_filters.category);
        if (res.search_filters.state) sp.set("state", res.search_filters.state);
        if (res.search_filters.level) sp.set("level", res.search_filters.level);
        sp.set("sort", initialParams.sort);
        router.push("/schemes?" + sp.toString());
        return;
      }
    } catch {
      // Fallback to keyword search
    }
    router.push(`/schemes?q=${encodeURIComponent(trimmed)}&sort=${initialParams.sort}`);
  }

  function startExplorerVoice(langToUse: string) {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setVoiceNote(t.assistant.micUnsupported);
      return;
    }

    setVoiceNote("");
    const rec = new SpeechCtor();
    rec.lang = langToUse;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || "";
      setListening(false);
      applySpokenQuery(spoken);
    };
    rec.onerror = (ev) => {
      if (ev.error === "language-not-supported" || ev.error === "network") {
        setVoiceNote(
          t.assistant.micUnsupported
        );
      } else if (ev.error === "not-allowed") {
        setVoiceNote(t.assistant.micDenied);
      }
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function toggleVoiceSearch() {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    startExplorerVoice(bcp47);
  }

  return (
    <>
      {/* Page Intro & Search Toolbar */}
      <section className="bg-pure-white border-b border-light-outline-variant py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                {t.explorer.eyebrow}
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                {t.explorer.title}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                {t.explorer.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-green-container text-on-green-container font-mono text-mono-sm tabular-nums">
                {totalCatalog} {t.explorer.seededBadge}
              </span>
              <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-saffron-container text-on-saffron-container font-mono text-mono-sm tabular-nums">
                {categories.length} {t.explorer.categoriesBadge}
              </span>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <form
            key={filterFormKey}
            ref={filterFormRef}
            action="/schemes"
            className="bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-md items-end"
          >
            <div className="lg:col-span-3 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-search"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.searchLabel}
              </label>
              <div className="flex items-center gap-gutter-sm bg-pure-white rounded-md border border-light-outline-variant px-gutter-md py-gutter-sm focus-within:border-brand-green focus-within:ring-2 focus-within:ring-brand-green/20">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                />
                <input
                  id="explorer-search"
                  name="q"
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  maxLength={150}
                  placeholder={t.explorer.searchPlaceholder}
                  className="w-full bg-transparent border-0 p-0 focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant"
                />
              </div>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-category"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.categoryLabel}
              </label>
              <select
                id="explorer-category"
                name="category"
                defaultValue={initialParams.category}
                onChange={submitLiveFilters}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">
                  {t.explorer.allCategories} ({categories.length})
                </option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {t.categories[item.id] || item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-state"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.stateLabel}
              </label>
              <select
                id="explorer-state"
                name="state"
                defaultValue={initialParams.state}
                onChange={submitLiveFilters}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">{t.explorer.allLocations}</option>
                {states.map((item) => (
                  <option key={item} value={item}>
                    {localizeState(item, locale) || item}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-level"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.levelLabel}
              </label>
              <select
                id="explorer-level"
                name="level"
                defaultValue={initialParams.level}
                onChange={submitLiveFilters}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">{t.explorer.allLevels}</option>
                <option value="central">{t.explorer.central}</option>
                <option value="state">{t.explorer.state}</option>
              </select>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-sort"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.sortLabel}
              </label>
              <select
                id="explorer-sort"
                name="sort"
                defaultValue={initialParams.sort}
                onChange={submitLiveFilters}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="featured">{t.explorer.sortFeatured}</option>
                <option value="name">{t.explorer.sortNameAsc}</option>
                <option value="name_desc">{t.explorer.sortNameDesc}</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-12 flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Button
                  type="button"
                  variant={listening ? "saffron" : "secondary"}
                  onClick={toggleVoiceSearch}
                >
                  {listening ? (
                    <>
                      <Square className="w-4 h-4" aria-hidden="true" />
                      <span>{t.explorer.voiceSearchListening}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-brand-green" aria-hidden="true" />
                      <span>{t.explorer.voiceSearchBtn}</span>
                    </>
                  )}
                </Button>
                {voiceNote && (
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {voiceNote}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                {hasFilters && (
                  <Button asChild variant="secondary">
                    <Link href="/schemes">{t.explorer.clearFilters}</Link>
                  </Button>
                )}
                <Button type="submit">{t.explorer.applyFilters}</Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Catalog Results */}
      <section className="py-section-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {t.explorer.showingPrefix}{" "}
              <span className="font-title text-forest-green">
                {listing.items.length}
              </span>{" "}
              {t.explorer.ofWord}{" "}
              <span className="font-title text-forest-green">
                {listing.total}{" "}
                {listing.total === 1
                  ? t.explorer.schemeWord
                  : t.explorer.schemesWord}
              </span>{" "}
              {t.explorer.foundWord} · {t.explorer.pageWord} {currentPage}{" "}
              {t.explorer.ofWord} {pages}
            </p>
            <Link
              href="/schemes"
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green transition-colors duration-state-change"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.explorer.resetFilters}</span>
            </Link>
          </div>

          {usingFallback && (
            <div
              role="status"
              className="rounded-lg border border-saffron/50 bg-saffron-container/45 px-gutter-md py-gutter-sm font-body text-body-sm text-forest-green"
            >
              {t.explorer.offlineBanner}
            </div>
          )}

          {initialParams.state &&
            listing.items.length > 0 &&
            !listing.items.some((s) => s.state === initialParams.state) && (
              <div
                role="note"
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant"
              >
                {t.explorer.stateCentralOnlyNote.replaceAll(
                  "{state}",
                  localizeState(initialParams.state, locale) ||
                    initialParams.state
                )}
              </div>
            )}

          {listing.items.length > 0 ? (
            <StaggerGrid
              key={`${currentPage}-${initialParams.category}-${initialParams.state}-${initialParams.level}-${initialParams.sort}-${initialParams.q}`}
              immediate
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
            >
              {listing.items.map((scheme) => (
                <StaggerItem key={scheme.id} className="h-full">
                  <SchemeCard scheme={scheme} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <EmptyState
              title={t.explorer.emptyTitle}
              description={t.explorer.emptyDesc}
              actionLabel={t.explorer.resetFilters}
              actionHref="/schemes"
            />
          )}

          {/* Pagination */}
          {pages > 1 && (
            <nav
              aria-label="Catalog pagination"
              className="pt-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant"
            >
              {initialParams.page > 1 ? (
                <Link
                  href={buildPageHref(
                    initialParams.page > pages ? 1 : initialParams.page - 1
                  )}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green font-label text-label-md transition-colors duration-state-change"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t.explorer.previousPage}</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface-variant font-label text-label-md opacity-70">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t.explorer.previousPage}</span>
                </span>
              )}

              <div className="flex items-center gap-gutter-sm">
                {Array.from({ length: pages }, (_, i) => i + 1).map(
                  (pageNumber) => (
                    <Link
                      key={pageNumber}
                      href={buildPageHref(pageNumber)}
                      aria-current={
                        pageNumber === initialParams.page ? "page" : undefined
                      }
                      className={cn(
                        "inline-flex items-center justify-center w-9 h-9 rounded-md font-mono text-mono-sm tabular-nums transition-colors duration-state-change",
                        pageNumber === initialParams.page
                          ? "bg-forest-green text-pure-white"
                          : "bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green"
                      )}
                    >
                      {pageNumber}
                    </Link>
                  )
                )}
              </div>

              {initialParams.page < pages ? (
                <Link
                  href={buildPageHref(initialParams.page + 1)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green font-label text-label-md transition-colors duration-state-change"
                >
                  <span>{t.explorer.nextPage}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface-variant font-label text-label-md opacity-70">
                  <span>{t.explorer.nextPage}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
