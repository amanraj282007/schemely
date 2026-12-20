"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Mic, RotateCcw, Search, Square, X } from "lucide-react";
import type { Category, Page, Scheme } from "@/lib/api";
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
    includeCentral?: boolean;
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
  const [compareItems, setCompareItems] = useState<Scheme[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const filterFormRef = useRef<HTMLFormElement | null>(null);

  const includeCentral = initialParams.includeCentral !== false;

  useEffect(() => {
    setSearchValue(initialParams.q);
  }, [initialParams.q]);

  const filterFormKey = [
    initialParams.q,
    initialParams.category,
    initialParams.state,
    String(includeCentral),
    initialParams.level,
    initialParams.sort,
  ].join("|");

  function submitLiveFilters(override?: { includeCentral?: boolean }) {
    if (!filterFormRef.current) return;
    const fd = new FormData(filterFormRef.current);
    const sp = new URLSearchParams();
    for (const key of ["q", "category", "state", "level", "sort"] as const) {
      const val = String(fd.get(key) || "").trim();
      if (val && !(key === "sort" && val === "featured")) sp.set(key, val);
    }
    const nextCentral =
      override?.includeCentral !== undefined
        ? override.includeCentral
        : (fd.get("include_central_checked") === "on" || !fd.get("state"));
    if (fd.get("state") && !nextCentral) {
      sp.set("include_central", "false");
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
      initialParams.level ||
      (initialParams.state && !includeCentral)
  );

  function buildPageHref(targetPage: number) {
    const sp = new URLSearchParams();
    if (initialParams.q) sp.set("q", initialParams.q);
    if (initialParams.category) sp.set("category", initialParams.category);
    if (initialParams.state) {
      sp.set("state", initialParams.state);
      if (!includeCentral) sp.set("include_central", "false");
    }
    if (initialParams.level) sp.set("level", initialParams.level);
    sp.set("sort", initialParams.sort);
    sp.set("page", String(targetPage));
    return "/schemes?" + sp.toString();
  }

  function buildClearParamHref(drop: "q" | "category" | "state" | "level" | "includeCentral") {
    const sp = new URLSearchParams();
    if (drop !== "q" && initialParams.q) sp.set("q", initialParams.q);
    if (drop !== "category" && initialParams.category) sp.set("category", initialParams.category);
    if (drop !== "state" && initialParams.state) {
      sp.set("state", initialParams.state);
      if (drop !== "includeCentral" && !includeCentral) sp.set("include_central", "false");
    }
    if (drop !== "level" && initialParams.level) sp.set("level", initialParams.level);
    if (initialParams.sort !== "featured") sp.set("sort", initialParams.sort);
    const qs = sp.toString();
    return qs ? `/schemes?${qs}` : "/schemes";
  }

  function toggleCompare(scheme: Scheme) {
    setCompareItems((prev) => {
      if (prev.some((x) => x.id === scheme.id)) {
        return prev.filter((x) => x.id !== scheme.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), scheme];
      }
      return [...prev, scheme];
    });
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
                onChange={() => submitLiveFilters()}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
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
                onChange={() => submitLiveFilters()}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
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
                onChange={() => submitLiveFilters()}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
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
                onChange={() => submitLiveFilters()}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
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
                {initialParams.state && (
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-light-outline-variant bg-pure-white font-body text-body-sm text-forest-green cursor-pointer">
                    <input
                      type="checkbox"
                      name="include_central_checked"
                      defaultChecked={includeCentral}
                      onChange={(e) => submitLiveFilters({ includeCentral: e.target.checked })}
                      className="rounded border-light-outline-variant text-brand-green focus:ring-brand-green"
                    />
                    <span>Include Central schemes</span>
                  </label>
                )}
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

            {hasFilters && (
              <div className="sm:col-span-2 lg:col-span-12 flex flex-wrap items-center gap-2 pt-1 border-t border-light-outline-variant/60">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">Active:</span>
                {initialParams.q && (
                  <Link href={buildClearParamHref("q")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-container text-on-green-container font-label text-label-sm">
                    <span>“{initialParams.q}”</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </Link>
                )}
                {initialParams.category && (
                  <Link href={buildClearParamHref("category")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-container text-on-green-container font-label text-label-sm">
                    <span>{t.categories[initialParams.category] || initialParams.category}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </Link>
                )}
                {initialParams.state && (
                  <Link href={buildClearParamHref("state")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-saffron-container text-on-saffron-container font-label text-label-sm">
                    <span>{localizeState(initialParams.state, locale) || initialParams.state}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </Link>
                )}
                {initialParams.state && !includeCentral && (
                  <Link href={buildClearParamHref("includeCentral")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container text-forest-green font-label text-label-sm">
                    <span>State schemes only</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </Link>
                )}
                {initialParams.level && (
                  <Link href={buildClearParamHref("level")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-container text-on-green-container font-label text-label-sm">
                    <span>{initialParams.level}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}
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
                  <SchemeCard
                    scheme={scheme}
                    compareSelected={compareItems.some((c) => c.id === scheme.id)}
                    onToggleCompare={() => toggleCompare(scheme)}
                  />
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

              <div className="flex flex-wrap items-center gap-gutter-xs">
                {(() => {
                  const windowPages: (number | "ellipsis")[] = [];
                  const keep = new Set<number>([1, pages, currentPage - 1, currentPage, currentPage + 1]);
                  const sorted = [...keep].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
                  for (let idx = 0; idx < sorted.length; idx++) {
                    if (idx > 0 && sorted[idx] - sorted[idx - 1] > 1) {
                      windowPages.push("ellipsis");
                    }
                    windowPages.push(sorted[idx]);
                  }
                  return windowPages.map((entry, idx) =>
                    entry === "ellipsis" ? (
                      <span
                        key={`ellipsis-${idx}`}
                        aria-hidden="true"
                        className="px-2 font-mono text-mono-sm text-light-on-surface-variant"
                      >
                        …
                      </span>
                    ) : (
                      <Link
                        key={entry}
                        href={buildPageHref(entry)}
                        aria-current={entry === currentPage ? "page" : undefined}
                        className={cn(
                          "inline-flex items-center justify-center min-w-[36px] px-2 h-9 rounded-md font-mono text-mono-sm tabular-nums transition-colors duration-state-change",
                          entry === currentPage
                            ? "bg-forest-green text-pure-white"
                            : "bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green"
                        )}
                      >
                        {entry}
                      </Link>
                    )
                  );
                })()}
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

      {compareItems.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 md:left-72 md:right-60 z-40 max-w-4xl mx-auto bg-forest-green text-pure-white rounded-xl border border-saffron/60 px-4 py-3 shadow-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-body-sm">
            <span className="font-label text-saffron">
              Compare ({compareItems.length}/3):
            </span>
            {compareItems.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCompare(c)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pure-white/15 hover:bg-pure-white/25 font-body text-xs cursor-pointer"
              >
                <span className="truncate max-w-[140px]">{c.name}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCompareItems([])}
            >
              Clear
            </Button>
            <Button
              type="button"
              variant="saffron"
              onClick={() => setCompareOpen(true)}
            >
              Compare Side by Side
            </Button>
          </div>
        </div>
      )}

      {compareOpen && compareItems.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare schemes side by side"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-pure-white rounded-2xl border border-light-outline-variant max-w-5xl w-full max-h-[85vh] overflow-y-auto p-gutter-lg shadow-2xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2 pb-gutter-sm border-b border-light-surface-container">
              <h2 className="font-headline text-headline-md text-forest-green">
                Side-by-Side Scheme Comparison
              </h2>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Close comparison"
                className="p-2 rounded-md border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {compareItems.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-2"
                >
                  <span className="font-mono text-mono-sm text-brand-green uppercase">
                    {s.state ? localizeState(s.state, locale) || s.state : t.explorer.centralGovt}
                  </span>
                  <h3 className="font-title text-title-md text-forest-green">{s.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    <strong>{t.detail.implementingBody}:</strong> {s.department}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface">
                    <strong>{t.detail.keyBenefits}:</strong> {s.benefits}
                  </p>
                  <Link
                    href={`/schemes/${s.id}`}
                    onClick={() => setCompareOpen(false)}
                    className="mt-auto pt-2 inline-flex items-center gap-1 font-label text-label-md text-brand-green hover:text-forest-green"
                  >
                    <span>{t.explorer.schemeDetails}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
