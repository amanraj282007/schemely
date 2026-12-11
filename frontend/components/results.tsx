"use client";

import { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  IndianRupee,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UserCheck,
  XCircle,
} from "lucide-react";
import { type Results, type Status, statuses } from "@/lib/api";
import { type Answers, formatAnswer } from "@/lib/questions";
import { Button } from "@/components/ui/button";
import { SchemeCard } from "@/components/catalog";
import { EmptyState } from "@/components/states";
import { cn } from "@/lib/utils";

function summarizeChecks(checks: { outcome: "pass" | "fail" | "missing" }[]) {
  const passed = checks.filter((c) => c.outcome === "pass").length;
  const failed = checks.filter((c) => c.outcome === "fail").length;
  const missing = checks.filter((c) => c.outcome === "missing").length;

  if (failed > 0) return `${failed} unmet`;
  if (missing > 0) return `${missing} missing`;
  return `${passed}/${checks.length} met`;
}

export function Dashboard({
  results,
  states,
  answers = {},
  edit,
}: {
  results: Results;
  states: string[];
  answers?: Answers;
  edit: () => void;
}) {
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
      answers.state,
      answers.residence ? formatAnswer(answers.residence) : "",
    ]
      .filter(Boolean)
      .join(" · ");
    profileChips.push({ label: loc, icon: "loc" });
  }
  if (answers.age) {
    profileChips.push({ label: `${answers.age} years`, icon: "age" });
  }
  if (answers.occupation) {
    profileChips.push({
      label: formatAnswer(answers.occupation),
      icon: "work",
    });
  }
  if (answers.income) {
    const numeric = Number(answers.income);
    profileChips.push({
      label: Number.isFinite(numeric)
        ? `₹${numeric.toLocaleString("en-IN")} / year`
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
                Personalized Recommendations
              </span>
              <h1
                ref={heading}
                tabIndex={-1}
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance focus:outline-none"
              >
                Your scheme matches
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Illustrative results based on your answers. Confirm final eligibility with the responsible department.
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              onClick={edit}
              className="w-fit"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>Edit answers</span>
            </Button>
          </div>

          {/* Active Profile Chips */}
          {profileChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {profileChips.map((chip) => (
                <span
                  key={chip.label}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-forest-green"
                >
                  {chip.icon === "loc" && (
                    <MapPin
                      className="w-4 h-4 text-brand-green"
                      aria-hidden="true"
                    />
                  )}
                  {chip.icon === "work" && (
                    <Briefcase
                      className="w-4 h-4 text-brand-green"
                      aria-hidden="true"
                    />
                  )}
                  {chip.icon === "pay" && (
                    <IndianRupee
                      className="w-4 h-4 text-brand-green"
                      aria-hidden="true"
                    />
                  )}
                  {chip.icon === "age" && (
                    <UserCheck
                      className="w-4 h-4 text-brand-green"
                      aria-hidden="true"
                    />
                  )}
                  <span>{chip.label}</span>
                </span>
              ))}
            </div>
          )}

          {/* Glanceable 3-Tier Summary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-xs">
            <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Likely eligible
                </span>
                <span className="font-headline text-headline-md text-forest-green tabular-nums">
                  {results.counts.likely}{" "}
                  {results.counts.likely === 1 ? "Scheme" : "Schemes"}
                </span>
              </div>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-green-container text-on-green-container font-label text-label-md">
                All rules met
              </span>
            </div>

            <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  More info needed
                </span>
                <span className="font-headline text-headline-md text-forest-green tabular-nums">
                  {results.counts.possible}{" "}
                  {results.counts.possible === 1 ? "Scheme" : "Schemes"}
                </span>
              </div>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-saffron-container text-on-saffron-container font-label text-label-md">
                Possible
              </span>
            </div>

            <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Not eligible
                </span>
                <span className="font-headline text-headline-md text-forest-green tabular-nums">
                  {results.counts.ineligible}{" "}
                  {results.counts.ineligible === 1 ? "Scheme" : "Schemes"}
                </span>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {results.items.length} Total
              </span>
            </div>
          </div>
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
              All categories ({results.items.length})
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
                Search results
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
                  placeholder="Name or keyword"
                  className="w-full bg-transparent border-0 p-0 focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-category"
                className="font-label text-label-md text-forest-green"
              >
                Category
              </label>
              <select
                id="results-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">All categories</option>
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
                State or union territory
              </label>
              <select
                id="results-state"
                value={state}
                onChange={(event) => setState(event.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">All locations</option>
                {states.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-level"
                className="font-label text-label-md text-forest-green"
              >
                Government level
              </label>
              <select
                id="results-level"
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">All levels</option>
                <option value="central">Central</option>
                <option value="state">State</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-status"
                className="font-label text-label-md text-forest-green"
              >
                Eligibility status
              </label>
              <select
                id="results-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">All statuses</option>
                {(Object.entries(statuses) as [Status, string][]).map(
                  ([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="results-sort"
                className="font-label text-label-md text-forest-green"
              >
                Sort by
              </label>
              <select
                id="results-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="relevance">Relevance</option>
                <option value="name">Name A–Z</option>
                <option value="name_desc">Name Z–A</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <p
              className="font-body text-body-md text-light-on-surface-variant tabular-nums"
              aria-live="polite"
            >
              {visible.length} of {results.items.length} schemes
            </p>
            {(search || category || state || level || status || sort !== "relevance") && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>

          {visible.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {visible.map((entry) => (
                <SchemeCard
                  key={entry.scheme.id}
                  scheme={entry.scheme}
                  status={entry.status}
                >
                  <details className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant">
                    <summary className="font-label text-label-md text-forest-green cursor-pointer list-none flex items-center justify-between gap-gutter-sm">
                      <span>Why this status?</span>
                      <span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-on-surface-variant">
                        <span>{summarizeChecks(entry.checks)}</span>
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
                          pass: "Met.",
                          fail: "Unmet.",
                          missing: "Missing.",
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
                              {check.explanation}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                </SchemeCard>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No schemes match these filters"
              description="Try clearing one of your active filters or searching with a broader keyword."
              actionLabel="Reset all filters"
              onReset={resetFilters}
            />
          )}
        </div>
      </section>
    </>
  );
}
