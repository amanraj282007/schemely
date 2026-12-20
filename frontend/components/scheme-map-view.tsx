"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  ExternalLink,
  Landmark,
  MapPin,
  Mic,
  Network,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Category, Scheme } from "@/lib/api";
import { CategoryIcon } from "@/components/catalog";
import { useI18n } from "@/components/i18n-provider";
import { NearbyOfficeFinder } from "@/components/nearby-office-finder";
import { localizeScheme, localizeState } from "@/lib/i18n/schemes-hi";
import { FALLBACK_STATES } from "@/lib/catalog-fallback";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

export function SchemeMapView({
  categories,
  schemes,
  totalSchemes,
  categoryCounts,
}: {
  categories: Category[];
  schemes: Scheme[];
  totalSchemes?: number;
  categoryCounts?: Record<string, number>;
}) {
  const { t, locale } = useI18n();
  const [selectedCat, setSelectedCat] = useState<string>(
    categories[0]?.id || "agriculture"
  );
  const [zoom, setZoom] = useState<number>(100);
  const branchRef = useRef<HTMLElement>(null);

  function selectSectorNode(catId: string) {
    setSelectedCat(catId);
    window.setTimeout(() => {
      branchRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  const grouped = useMemo(() => {
    const map: Record<string, Scheme[]> = {};
    for (const cat of categories) map[cat.id] = [];
    for (const s of schemes) {
      if (!map[s.category.id]) map[s.category.id] = [];
      map[s.category.id].push(s);
    }
    return map;
  }, [categories, schemes]);

  const activeCategory =
    categories.find((c) => c.id === selectedCat) || categories[0];
  const activeSchemes = grouped[activeCategory?.id || ""] || [];
  const centralSchemes = activeSchemes.filter((s) => s.level === "central");
  const stateSchemes = activeSchemes.filter((s) => s.level === "state");

  const activeIdx = Math.max(
    0,
    categories.findIndex((c) => c.id === activeCategory?.id)
  );

  return (
    <div className="py-gutter-lg md:py-gutter-xl pb-24">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
        {/* Top Blueprint Toolbar */}
        <div className="bg-pure-white rounded-xl border border-light-outline-variant px-gutter-lg py-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
              {t.map.eyebrow} · {(totalSchemes ?? schemes.length).toLocaleString("en-IN")} {t.home.schemesUpper}
            </span>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-forest-green">
              {t.map.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="inline-flex items-center gap-1 rounded-md border border-light-outline-variant bg-light-surface-container-low p-1">
              <button
                type="button"
                aria-label="Zoom out diagram"
                onClick={() => setZoom((z) => Math.max(85, z - 10))}
                className="p-1.5 rounded hover:bg-pure-white text-forest-green cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-mono-sm text-forest-green px-2 tabular-nums">
                {zoom}%
              </span>
              <button
                type="button"
                aria-label="Zoom in diagram"
                onClick={() => setZoom((z) => Math.min(115, z + 10))}
                className="p-1.5 rounded hover:bg-pure-white text-forest-green cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <Link
              href="/profile"
              className="inline-flex items-center gap-2 px-gutter-md py-gutter-sm rounded-md bg-saffron text-light-on-tertiary font-label text-label-md hover:bg-saffron-container transition-colors shadow-xs"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t.map.runEligibility}</span>
            </Link>
          </div>
        </div>

        {/* Main Workspace Split: Node Blueprint + Inspector */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
          {/* Left 9 cols: Interactive Node Canvas */}
          <div className="xl:col-span-9 min-w-0 flex flex-col gap-gutter-lg">
            <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-md md:p-gutter-lg shadow-sm overflow-x-auto">
              <div
                style={{
                  transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
                  transformOrigin: "top center",
                }}
                className="transition-transform duration-200 flex flex-col items-center gap-5 md:gap-6 md:min-w-[640px]"
              >
                {/* Root Taxonomy Node */}
                <div className="inline-flex items-center gap-3 px-4 md:px-6 py-3 rounded-xl bg-forest-green text-pure-white border-2 border-saffron/60 shadow-md max-w-full">
                  <Network className="w-5 h-5 text-saffron shrink-0" aria-hidden="true" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-title-md">
                      {t.map.taxonomyTitle}
                    </span>
                    <span className="font-mono text-mono-sm text-[#CEFAEB]">
                      {categories.length} {t.map.sectorsWord} · {(totalSchemes ?? schemes.length).toLocaleString("en-IN")} {t.map.activeSchemesWord}
                    </span>
                  </div>
                </div>

                {/* SVG Trunk & Branches (Desktop/Tablet) */}
                <svg
                  viewBox="0 0 1000 56"
                  className="hidden md:block w-full h-12 -my-3 text-light-outline-variant"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <line x1="500" y1="0" x2="500" y2="24" stroke="#237A57" strokeWidth="2.5" />
                  <line x1="50" y1="24" x2="950" y2="24" stroke="currentColor" strokeWidth="1.8" />
                  {categories.map((cat, idx) => {
                    const x = 50 + idx * (900 / Math.max(1, categories.length - 1));
                    const isActive = cat.id === activeCategory?.id;
                    return (
                      <g key={cat.id}>
                        {isActive && (
                          <line
                            x1="500"
                            y1="24"
                            x2={x}
                            y2="24"
                            stroke="#E8B75A"
                            strokeWidth="3"
                            className="transition-all duration-300"
                          />
                        )}
                        <line
                          x1={x}
                          y1="24"
                          x2={x}
                          y2="56"
                          stroke={isActive ? "#123C32" : "currentColor"}
                          strokeWidth={isActive ? "2.8" : "1.5"}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* 10 Category Nodes */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 w-full">
                  {categories.map((cat, idx) => {
                    const isSelected = cat.id === activeCategory?.id;
                    const count = categoryCounts?.[cat.id] ?? (grouped[cat.id] || []).length;
                    const letter = LETTERS[idx] || String(idx + 1);
                    return (
                      <motion.button
                        key={cat.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => selectSectorNode(cat.id)}
                        className={cn(
                          "rounded-xl border p-3 text-left flex flex-col gap-2 cursor-pointer transition-all",
                          isSelected
                            ? "bg-forest-green text-pure-white border-saffron shadow-md ring-2 ring-saffron/30"
                            : "bg-light-surface-container-low text-forest-green border-light-outline-variant hover:border-brand-green hover:bg-pure-white"
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={cn(
                              "px-1.5 py-0.5 rounded font-mono text-mono-sm font-semibold",
                              isSelected
                                ? "bg-saffron text-light-on-tertiary"
                                : "bg-green-container text-on-green-container"
                            )}
                          >
                            {letter}
                          </span>
                          <span
                            className={cn(
                              "font-mono text-mono-sm",
                              isSelected
                                ? "text-[#CEFAEB]"
                                : "text-light-on-surface-variant"
                            )}
                          >
                            {count} {t.explorer.schemesWord}
                          </span>
                        </div>
                        <span className="font-label text-label-md leading-tight line-clamp-2">
                          {t.categories[cat.id] || cat.name}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Active Branch Expanded Scheme Tree */}
            <AnimatePresence mode="wait">
              {activeCategory && (
                <motion.section
                  ref={branchRef}
                  key={activeCategory.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="bg-pure-white rounded-xl border-2 border-forest-green/80 p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-surface-container">
                    <div className="flex items-center gap-3">
                      <CategoryIcon category={activeCategory.id} size="lg" />
                      <div>
                        <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
                          {t.map.activeBranchPrefix} {LETTERS[activeIdx]}
                        </span>
                        <h2 className="font-headline text-headline-md text-forest-green">
                          {t.categories[activeCategory.id] || activeCategory.name}
                        </h2>
                      </div>
                    </div>

                    <Link
                      href={`/schemes?category=${encodeURIComponent(activeCategory.id)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-forest-green text-pure-white font-label text-label-md hover:bg-brand-green transition-colors"
                    >
                      <span>{t.map.openSectorExplorer}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  {/* Central vs State Nodes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                    {/* Central Column */}
                    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant/60">
                        <span className="inline-flex items-center gap-1.5 font-label text-label-md text-forest-green">
                          <Landmark className="w-4 h-4 text-brand-green" />
                          <span>{t.map.centralHeading}</span>
                        </span>
                        <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-green-container text-on-green-container">
                          {centralSchemes.length}
                        </span>
                      </div>
                      {centralSchemes.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          {centralSchemes.map((raw) => {
                            const s = localizeScheme(raw, locale);
                            return (
                              <Link
                                key={s.id}
                                href={`/schemes/${s.id}`}
                                className="group rounded-lg border border-light-outline-variant bg-pure-white p-3 hover:border-brand-green transition-colors flex flex-col gap-1"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-title text-title-md text-forest-green group-hover:text-brand-green transition-colors">
                                    {s.name}
                                  </span>
                                  <ExternalLink className="w-3.5 h-3.5 text-brand-green shrink-0 mt-1" />
                                </div>
                                <span className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                                  {s.benefits}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="font-body text-body-sm text-light-on-surface-variant py-3">
                          {t.map.noCentralMsg}
                        </p>
                      )}
                    </div>

                    {/* State Column */}
                    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant/60">
                        <span className="inline-flex items-center gap-1.5 font-label text-label-md text-forest-green">
                          <Building2 className="w-4 h-4 text-saffron" />
                          <span>{t.map.stateHeading}</span>
                        </span>
                        <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-saffron-container text-on-saffron-container">
                          {stateSchemes.length}
                        </span>
                      </div>
                      {stateSchemes.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          {stateSchemes.map((raw) => {
                            const s = localizeScheme(raw, locale);
                            return (
                              <Link
                                key={s.id}
                                href={`/schemes/${s.id}`}
                                className="group rounded-lg border border-light-outline-variant bg-pure-white p-3 hover:border-brand-green transition-colors flex flex-col gap-1"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-title text-title-md text-forest-green group-hover:text-brand-green transition-colors">
                                    {s.name}
                                  </span>
                                  <span className="inline-flex items-center gap-1 font-mono text-mono-sm px-2 py-0.5 rounded bg-saffron-container text-on-saffron-container shrink-0">
                                    <MapPin className="w-3 h-3" />
                                    {localizeState(s.state, locale)}
                                  </span>
                                </div>
                                <span className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                                  {s.benefits}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="font-body text-body-sm text-light-on-surface-variant py-3">
                          {t.map.noStateMsg}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>

          {/* Right 3 cols: Floating Inspector Card */}
          {activeCategory && (
            <aside className="xl:col-span-3 xl:sticky xl:top-24 bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
                  {t.map.inspectorBadge}
                </span>
                <span className="px-2 py-0.5 rounded bg-green-container text-on-green-container font-mono text-mono-sm font-semibold">
                  {t.map.sectorWord} {LETTERS[activeIdx]}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-forest-green">
                  {t.categories[activeCategory.id] || activeCategory.name}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.map.inspectorDesc}
                </p>
              </div>

              <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between font-body text-body-sm">
                    <span className="text-light-on-surface-variant">{t.map.totalSchemesLabel}</span>
                    <span className="font-mono font-semibold text-forest-green tabular-nums">
                      {(categoryCounts?.[activeCategory.id] ?? activeSchemes.length).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-body text-body-sm">
                    <span className="text-light-on-surface-variant">{t.map.centralLevelLabel}</span>
                    <span className="font-mono font-semibold text-brand-green tabular-nums">
                      {centralSchemes.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-body text-body-sm">
                    <span className="text-light-on-surface-variant">{t.map.stateLevelLabel}</span>
                    <span className="font-mono font-semibold text-on-saffron-container tabular-nums">
                      {stateSchemes.length}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Link
                    href={`/schemes?category=${encodeURIComponent(activeCategory.id)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-forest-green text-pure-white font-label text-label-md hover:bg-brand-green transition-colors"
                  >
                    <span>
                      {t.map.inspectAllPrefix}{" "}
                      {(categoryCounts?.[activeCategory.id] ?? activeSchemes.length).toLocaleString("en-IN")}{" "}
                      {t.explorer.schemesWord}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                <Link
                  href="/profile"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-saffron text-light-on-tertiary font-label text-label-md hover:bg-saffron-container transition-colors"
                >
                  <span>{t.map.checkFitPrefix} {LETTERS[activeIdx]}</span>
                </Link>
                <Link
                  href="/assistant"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-pure-white text-forest-green font-label text-label-md hover:border-brand-green transition-colors"
                >
                  <Mic className="w-4 h-4 text-brand-green" />
                  <span>{t.map.askVoiceBtn}</span>
                </Link>
              </div>
            </aside>
          )}
        </div>

        {/* All 36 States & Union Territories Quick Browse Strip */}
        <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-green" aria-hidden="true" />
              <h2 className="font-headline text-title-lg text-forest-green">
                Browse by State &amp; Union Territory ({FALLBACK_STATES.length})
              </h2>
            </div>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Select any state or UT to view both regional and all-India schemes.
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {FALLBACK_STATES.map((st) => (
              <Link
                key={st}
                href={`/schemes?state=${encodeURIComponent(st)}`}
                className="px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:border-brand-green hover:bg-green-container hover:text-on-green-container font-body text-body-sm text-forest-green transition-colors"
              >
                {localizeState(st, locale) || st}
              </Link>
            ))}
          </div>
        </section>

        {/* Live Location / PIN Nearby Office & CSC Locator */}
        <NearbyOfficeFinder />
      </div>
    </div>
  );
}
