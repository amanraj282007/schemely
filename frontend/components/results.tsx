"use client";

import { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  IndianRupee,
  MapPin,
  Printer,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UserCheck,
  XCircle,
} from "lucide-react";
import { type Results } from "@/lib/api";
import { type Answers, formatAnswer } from "@/lib/questions";
import { Button } from "@/components/ui/button";
import { SchemeCard } from "@/components/catalog";
import { EmptyState } from "@/components/states";
import { useI18n } from "@/components/i18n-provider";
import { localizeState } from "@/lib/i18n/schemes-hi";
import { ScoreRing, StaggerGrid, StaggerItem } from "@/components/motion";
import { localizeCheckExplanation, summarizeChecks } from "@/lib/format-rule";
import { cn } from "@/lib/utils";

export function Dashboard({
  results,
  states,
  answers = {},
  offlineFallback = false,
  edit,
}: {
  results: Results;
  states: string[];
  answers?: Answers;
  offlineFallback?: boolean;
  edit: () => void;
}) {
  const { t, locale } = useI18n();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("relevance");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  const categories = [
    ...new Set(results.items.map((entry) => entry.scheme.category.name)),
  ].sort();

  const visible = results.items.filter((entry) => {
    const scheme = entry.scheme;
    const text = [
      scheme.name,
      scheme.description,
      scheme.category.name,
      scheme.benefits,
    ]
      .join(" ")
      .toLowerCase();
    const matchesSearch = search
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((word) => text.includes(word));

    return (
      matchesSearch &&
      (!category || scheme.category.name === category) &&
      (!state || !scheme.state || scheme.state === state) &&
      (!level || scheme.level === level) &&
      (!status || entry.status === status)
    );
  });

  if (sort !== "relevance") {
    visible.sort(
      (a, b) =>
        a.scheme.name.localeCompare(b.scheme.name) *
        (sort === "name_desc" ? -1 : 1)
    );
  }

  function resetFilters() {
    setSearch("");
    setCategory("");
    setState("");
    setLevel("");
    setStatus("");
    setSort("relevance");
  }

  const profileChips: { label: string; icon: "loc" | "work" | "pay" | "age" }[] = [];
  if (answers.state || answers.residence) {
    const loc = [
      answers.state ? localizeState(answers.state, locale) || answers.state : "",
      answers.residence
        ? t.questionnaire.options[answers.residence] ||
          formatAnswer(answers.residence)
        : "",
    ]
      .filter(Boolean)
      .join(" · ");
    profileChips.push({ label: loc, icon: "loc" });
  }
  if (answers.age) {
    profileChips.push({ label: `${answers.age}`, icon: "age" });
  }
  if (answers.occupation) {
    profileChips.push({
      label:
        t.questionnaire.options[answers.occupation] ||
        formatAnswer(answers.occupation),
      icon: "work",
    });
  }
  if (answers.income) {
    const numeric = Number(answers.income);
    profileChips.push({
      label: Number.isFinite(numeric)
        ? `₹${numeric.toLocaleString("en-IN")}`
        : answers.income,
      icon: "pay",
    });
  }

  return (
    <>
      {/* Profile Summary & Metrics Header */}
      <section className="bg-pure-white border-b border-light-outline-variant py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                {t.results.eyebrow}
              </span>
              <h1
                ref={heading}
                tabIndex={-1}
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance focus:outline-none"
              >
                {t.results.title}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {t.results.subtitle}
              </p>
              <div
                role="note"
                className="mt-1 inline-flex items-start gap-2 rounded-lg border border-saffron/50 bg-saffron-container/45 px-gutter-md py-gutter-sm font-body text-body-sm text-forest-green"
              >
                <CircleHelp className="w-4 h-4 text-on-saffron-container shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.results.indicativeBanner}</span>
              </div>
              {offlineFallback && (
                <div
                  role="status"
                  className="mt-1 inline-flex items-start gap-2 rounded-lg border border-saffron/60 bg-saffron-container/60 px-gutter-md py-gutter-sm font-body text-body-sm text-forest-green"
                >
                  <CircleHelp className="w-4 h-4 text-on-saffron-container shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.results.offlineBanner}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <Button
                type="button"
                variant="secondary"
                onClick={() => window.print()}
                className="w-fit"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={edit}
                className="w-fit"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>{t.results.editAnswers}</span>
              </Button>
            </div>
          </div>

          {profileChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {profileChips.map((chip) => (
                <span
                  key={chip.label}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-forest-green"
                >
                  {chip.icon === "loc" && (
                    <MapPin className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  )}
                  {chip.icon === "work" && (
                    <Briefcase className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  )}
                  {chip.icon === "pay" && (
                    <IndianRupee className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  )}
                  {chip.icon === "age" && (
                    <UserCheck className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  )}
                  <span>{chip.label}</span>
                </span>
              ))}
            </div>
          )}

          {/* Glanceable 3-Tier Summary Metrics with Animated Radial Score Rings */}
          {(() => {
            const totalEvaluated =
              results.total_evaluated ||
              results.counts.likely +
                results.counts.possible +
                results.counts.ineligible;
            return (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-xs">
                  <div className="p-gutter-md rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {t.results.likelyTitle}
                      </span>
                      <span className="font-headline text-headline-md text-forest-green tabular-nums">
                        {results.counts.likely}{" "}
                        {results.counts.likely === 1
                          ? t.results.schemeWord
                          : t.results.schemesWord}
                      </span>
                      <span className="inline-flex w-fit items-center px-gutter-sm py-0.5 rounded-full bg-green-container text-on-green-container font-label text-label-sm">
                        {t.results.likelyBadge}
                      </span>
                    </div>
                    <ScoreRing
                      value={results.counts.likely}
                      total={Math.max(1, totalEvaluated)}
                      label={`${results.counts.likely}`}
                      color="#237A57"
                    />
                  </div>

                  <div className="p-gutter-md rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {t.results.possibleTitle}
                      </span>
                      <span className="font-headline text-headline-md text-forest-green tabular-nums">
                        {results.counts.possible}{" "}
                        {results.counts.possible === 1
                          ? t.results.schemeWord
                          : t.results.schemesWord}
                      </span>
                      <span className="inline-flex w-fit items-center px-gutter-sm py-0.5 rounded-full bg-saffron-container text-on-saffron-container font-label text-label-sm">
                        {t.results.possibleBadge}
                      </span>
                    </div>
                    <ScoreRing
                      value={results.counts.possible}
                      total={Math.max(1, totalEvaluated)}
                      label={`${results.counts.possible}`}
                      color="#E8B75A"
                    />
                  </div>

                  <div className="p-gutter-md rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {t.results.ineligibleTitle}
                      </span>
                      <span className="font-headline text-headline-md text-forest-green tabular-nums">
                        {results.counts.ineligible}{" "}
                        {results.counts.ineligible === 1
                          ? t.results.schemeWord
                          : t.results.schemesWord}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {totalEvaluated.toLocaleString("en-IN")} {t.results.totalSuffix}
                      </span>
                    </div>
                    <ScoreRing
                      value={results.counts.ineligible}
                      total={Math.max(1, totalEvaluated)}
                      label={`${results.counts.ineligible}`}
                      color="#94A3B8"
                    />
                  </div>
                </div>
                {results.truncated && (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Showing top {results.items.length} prioritized schemes out of{" "}
                    {totalEvaluated.toLocaleString("en-IN")} evaluated.
                  </p>
                )}
              </>
            );
          })()}
        </div>
      </section>

      {/* Filter & Matched Schemes Grid */}
      <section className="py-section-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          {/* Category Breakdown Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            aria-label="Category breakdown"
          >
            <button
              type="button"
              aria-pressed={category === ""}
              onClick={() => setCategory("")}
              className={cn(
                "px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer",
                category === ""
                  ? "bg-forest-green text-pure-white"
                  : "bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green"
              )}
            >
              {t.results.allCategories} ({results.items.length})
            </button>
            {Object.entries(results.categories)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([key, value]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={category === key}
                  onClick={() => setCategory(category === key ? "" : key)}
                  className={cn(
                    "px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer",
                    category === key
                      ? "bg-forest-green text-pure-white"
                      : "bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green"
                  )}
                >
                  {key} · {value}
                </button>
              ))}
          </div>

          {/* Search & Filter Toolbar */}
          <div className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-md items-end shadow-sm">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-search"
                className="font-label text-label-md text-forest-green"
              >
                {t.results.searchLabel}
              </label>
              <div className="flex items-center gap-gutter-xs bg-pure-white rounded-md border border-light-outline-variant px-gutter-sm py-gutter-sm focus-within:border-brand-green focus-within:ring-2 focus-within:ring-brand-green/20">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                />
                <input
                  id="results-search"
                  value={search}
                  maxLength={150}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t.explorer.searchPlaceholder}
                  className="w-full bg-transparent border-0 p-0 focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-category"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.categoryLabel}
              </label>
              <select
                id="results-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">{t.explorer.allCategories}</option>
                {categories.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-state"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.stateLabel}
              </label>
              <select
                id="results-state"
                value={state}
                onChange={(event) => setState(event.target.value)}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">{t.explorer.allLocations}</option>
                {states.map((name) => (
                  <option key={name} value={name}>
                    {localizeState(name, locale) || name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-level"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.levelLabel}
              </label>
              <select
                id="results-level"
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">{t.explorer.allLevels}</option>
                <option value="central">{t.explorer.central}</option>
                <option value="state">{t.explorer.state}</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-status"
                className="font-label text-label-md text-forest-green"
              >
                {t.results.statusLabel}
              </label>
              <select
                id="results-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">{t.results.allStatuses}</option>
                <option value="likely">{t.results.statusLikely}</option>
                <option value="possible">{t.results.statusPossible}</option>
                <option value="ineligible">{t.results.statusIneligible}</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-sort"
                className="font-label text-label-md text-forest-green"
              >
                {t.explorer.sortLabel}
              </label>
              <select
                id="results-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full h-[42px] truncate rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="relevance">{t.results.sortRelevance}</option>
                <option value="name">{t.explorer.sortNameAsc}</option>
                <option value="name_desc">{t.explorer.sortNameDesc}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <p
              className="font-body text-body-md text-light-on-surface-variant tabular-nums"
              aria-live="polite"
            >
              {visible.length} {t.explorer.ofWord} {results.items.length}{" "}
              {t.explorer.schemesWord}
            </p>
            {(search || category || state || level || status || sort !== "relevance") && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{t.explorer.resetFilters}</span>
              </button>
            )}
          </div>

          {visible.length > 0 ? (
            <StaggerGrid
              key={`${category}-${state}-${level}-${status}-${sort}-${search}`}
              immediate
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
            >
              {visible.map((entry) => (
                <StaggerItem key={entry.scheme.id} className="h-full">
                  <SchemeCard scheme={entry.scheme} status={entry.status}>
                    <details className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant">
                      <summary className="font-label text-label-md text-forest-green cursor-pointer list-none flex items-center justify-between gap-gutter-sm">
                        <span>{t.results.whyStatus}</span>
                        <span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-on-surface-variant">
                          <span>{summarizeChecks(entry.checks, t.results)}</span>
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </summary>

                      <ul className="mt-gutter-sm flex flex-col gap-gutter-xs">
                        {entry.checks.map((check, checkIndex) => {
                          const Icon =
                            check.outcome === "pass"
                              ? CheckCircle2
                              : check.outcome === "fail"
                                ? XCircle
                                : CircleHelp;
                          const outcomeLabel = {
                            pass: t.results.met,
                            fail: t.results.unmet,
                            missing: t.results.missing,
                          }[check.outcome];
                          const iconClass =
                            check.outcome === "pass"
                              ? "text-brand-green"
                              : check.outcome === "fail"
                                ? "text-light-error"
                                : "text-on-saffron-container";

                          return (
                            <li
                              key={checkIndex}
                              className="flex items-start gap-gutter-xs font-body text-body-sm text-light-on-surface"
                            >
                              <Icon
                                className={cn("w-4 h-4 shrink-0 mt-0.5", iconClass)}
                                aria-hidden="true"
                              />
                              <span>
                                <strong className="font-label">
                                  {outcomeLabel}
                                </strong>{" "}
                                {localizeCheckExplanation(check, t, locale)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  </SchemeCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <EmptyState
              title={t.results.emptyTitle}
              description={t.results.emptyDesc}
              actionLabel={t.explorer.resetFilters}
              onReset={resetFilters}
            />
          )}
        </div>
      </section>
    </>
  );
}
