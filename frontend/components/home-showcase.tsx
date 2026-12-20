"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Compass,
  Mic,
  Network,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Category, Scheme } from "@/lib/api";
import { SchemeCard } from "@/components/catalog";
import { useI18n } from "@/components/i18n-provider";
import { type LocaleCode } from "@/lib/i18n/languages";
import { localizeScheme, localizeState } from "@/lib/i18n/schemes-hi";
import { CitizenIllustration, type CitizenSceneKey } from "@/components/illustrations";
import { cn } from "@/lib/utils";

const CATEGORY_LETTERS: Record<string, string> = {
  agriculture: "A",
  disability: "B",
  education: "C",
  employment: "D",
  business: "E",
  finance: "F",
  health: "G",
  housing: "H",
  senior: "I",
  women: "J",
};

const CATEGORY_SCENES: Record<string, CitizenSceneKey> = {
  agriculture: "farmer",
  business: "business",
  disability: "support",
  education: "student",
  employment: "business",
  finance: "support",
  health: "household",
  housing: "household",
  senior: "senior",
  women: "women",
};

export function HeroCarousel3D({
  categories,
  schemes,
  categoryCounts,
}: {
  categories: Category[];
  schemes: Scheme[];
  categoryCounts?: Record<string, number>;
}) {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const items = categories.slice(0, 10);
  const count = items.length || 1;

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const countsByCategory = useMemo(() => {
    if (categoryCounts) return categoryCounts;
    const map: Record<string, number> = {};
    for (const s of schemes) {
      map[s.category.id] = (map[s.category.id] || 0) + 1;
    }
    return map;
  }, [categoryCounts, schemes]);

  useEffect(() => {
    if (reduced || paused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [count, paused, reduced]);

  const activeCategory = items[activeIndex % count];
  if (!activeCategory) return null;

  const activeLetter =
    CATEGORY_LETTERS[activeCategory.id] || String.fromCharCode(65 + activeIndex);
  const activeSchemeCount = countsByCategory[activeCategory.id] || 0;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative bg-pure-white/90 backdrop-blur-md rounded-2xl border border-light-outline-variant p-gutter-md md:p-gutter-lg shadow-md overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-surface-container">
        <div className="inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" aria-hidden="true" />
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            {t.home.carouselTag}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume 3D rotation" : "Pause 3D rotation"}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-light-outline-variant text-light-on-surface-variant hover:border-brand-green hover:text-forest-green font-mono text-mono-sm cursor-pointer transition-colors"
          >
            {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{paused ? t.home.pausedLabel : t.home.hoverToPause}</span>
          </button>
        </div>
      </div>

      {/* True 3D Perspective Fan — All 10 Citizen Pass Cards without Edge Intersection */}
      <div
        className="relative h-56 sm:h-60 flex items-center justify-center select-none my-gutter-sm overflow-hidden"
        style={{ perspective: "1100px" }}
      >
        <div
          className="relative w-56 h-44 sm:w-64 sm:h-48"
          style={{ transformStyle: "preserve-3d" }}
        >
          {items.map((cat, idx) => {
            let offset = idx - (activeIndex % count);
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;

            const absOff = Math.abs(offset);
            const isActive = offset === 0;
            const translateX =
              offset === 0
                ? 0
                : offset === 1
                  ? 138
                  : offset === -1
                    ? -138
                    : offset * 105;
            const translateZ =
              absOff === 0 ? 0 : absOff === 1 ? -90 : absOff === 2 ? -170 : -240;
            const rotateY =
              offset === 0 ? 0 : offset === 1 ? -22 : offset === -1 ? 22 : -offset * 16;
            const scale =
              absOff === 0 ? 1 : absOff === 1 ? 0.86 : absOff === 2 ? 0.72 : 0.58;
            const opacity =
              absOff === 0 ? 1 : absOff === 1 ? 0.92 : absOff === 2 ? 0.42 : 0;
            const zIndex = absOff === 0 ? 30 : absOff === 1 ? 20 : absOff === 2 ? 10 : 0;

            const letter = CATEGORY_LETTERS[cat.id] || String.fromCharCode(65 + idx);
            const catCount = countsByCategory[cat.id] || 0;
            const scene = CATEGORY_SCENES[cat.id] || "support";
            const label = t.categories[cat.id] || cat.name;

            return (
              <Link
                key={cat.id}
                href={`/schemes?category=${encodeURIComponent(cat.id)}`}
                tabIndex={absOff > 2 ? -1 : undefined}
                aria-hidden={absOff > 2 ? true : undefined}
                onClick={(e) => {
                  if (!isActive) {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                style={{
                  transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                  pointerEvents: absOff > 2 ? "none" : "auto",
                  transition:
                    "transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease",
                }}
                className={cn(
                  "absolute inset-0 rounded-2xl p-4 flex flex-col justify-between border-2 shadow-md overflow-hidden",
                  isActive
                    ? "bg-gradient-to-br from-[#123C32] via-[#194E40] to-[#0D2B23] text-pure-white border-saffron shadow-xl ring-2 ring-saffron/30"
                    : "bg-pure-white/95 text-forest-green border-light-outline-variant hover:border-brand-green"
                )}
              >
                {/* Top Pill Header */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold tracking-wide",
                      isActive
                        ? "bg-saffron text-[#0B1C14]"
                        : "bg-green-container text-on-green-container"
                    )}
                  >
                    {letter} · {catCount} {t.explorer.schemesWord}
                  </span>
                  <span
                    className={cn(
                      "w-2.5 h-2.5 rounded-full",
                      isActive ? "bg-[#6EE7B7]" : "bg-light-outline-variant"
                    )}
                    aria-hidden="true"
                  />
                </div>

                {/* Landscape Illustrated Medallion + Editorial Title */}
                <div className="flex items-center gap-3.5 my-1">
                  <div
                    className={cn(
                      "p-1.5 rounded-2xl shrink-0",
                      isActive
                        ? "bg-pure-white/15 ring-1 ring-saffron/50"
                        : "bg-light-surface-container-low border border-light-outline-variant"
                    )}
                  >
                    <CitizenIllustration scene={scene} className="w-12 h-12" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span
                      className={cn(
                        "font-display font-bold text-title-md leading-snug line-clamp-2",
                        isActive ? "text-pure-white" : "text-forest-green"
                      )}
                    >
                      {label}
                    </span>
                  </div>
                </div>

                {/* Bottom Action Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-sm transition-colors",
                      isActive
                        ? "bg-pure-white/15 text-[#FDE68A]"
                        : "bg-light-surface-container text-brand-green"
                    )}
                  >
                    <span>{t.home.exploreWord}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-wider",
                      isActive ? "text-[#A7F3D0]" : "text-light-on-surface-variant"
                    )}
                  >
                    Schemely
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Left / Right Step Controls */}
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
          aria-label="Previous category"
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-pure-white/95 border border-light-outline-variant shadow-sm flex items-center justify-center text-forest-green hover:border-brand-green cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
          aria-label="Next category"
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-pure-white/95 border border-light-outline-variant shadow-sm flex items-center justify-center text-forest-green hover:border-brand-green cursor-pointer transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Active Strip + Clickable Dots */}
      <div className="pt-gutter-sm border-t border-light-surface-container flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-green-container text-on-green-container font-semibold shrink-0">
            {activeLetter}
          </span>
          <span className="font-label text-label-md text-forest-green truncate">
            {t.categories[activeCategory.id] || activeCategory.name}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
            ({activeSchemeCount})
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1" role="tablist" aria-label="Sector slides">
            {items.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={t.categories[cat.id] || cat.name}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "h-1.5 rounded-full transition-all cursor-pointer",
                  idx === activeIndex
                    ? "w-5 bg-forest-green dark:bg-saffron"
                    : "w-1.5 bg-light-outline-variant hover:bg-brand-green"
                )}
              />
            ))}
          </div>
          <Link
            href={`/schemes?category=${encodeURIComponent(activeCategory.id)}`}
            className="inline-flex items-center gap-1 font-label text-label-md text-brand-green hover:text-forest-green shrink-0"
          >
            <span>{t.home.exploreWord}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function InteractiveInspectDeck() {
  const { t } = useI18n();
  const [selected, setSelected] = useState(0);

  const cards = [
    {
      num: "01",
      tag: t.home.inspectActive,
      title: t.home.inspectCards[0]?.title ?? "Visual Scheme Map",
      body: t.home.inspectCards[0]?.body ?? "",
      href: "/map",
      cta: t.home.inspectCards[0]?.cta ?? t.home.openVisualMap,
    },
    {
      num: "02",
      tag: t.home.inspectTag,
      title: t.home.inspectCards[1]?.title ?? "5-Step Eligibility Engine",
      body: t.home.inspectCards[1]?.body ?? "",
      href: "/profile",
      cta: t.home.inspectCards[1]?.cta ?? t.home.ctaPrimary,
    },
    {
      num: "03",
      tag: t.home.inspectTag,
      title: t.home.inspectCards[2]?.title ?? "Explainable Rule Breakdown",
      body: t.home.inspectCards[2]?.body ?? "",
      href: "/profile",
      cta: t.home.inspectCards[2]?.cta ?? t.home.ctaPrimary,
    },
    {
      num: "04",
      tag: t.home.inspectTag,
      title: t.home.inspectCards[3]?.title ?? "11-Language AI Voice Agent",
      body: t.home.inspectCards[3]?.body ?? "",
      href: "/assistant",
      cta: t.home.inspectCards[3]?.cta ?? t.home.ctaVoice,
    },
  ];

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        {cards.map((card, idx) => {
          const isSelected = selected === idx;
          return (
            <motion.div
              key={card.num}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.16 }}
              onClick={() => setSelected(idx)}
              className={cn(
                "relative rounded-xl border p-gutter-md flex flex-col justify-between gap-gutter-sm cursor-pointer transition-colors bg-pure-white shadow-sm",
                isSelected
                  ? "border-forest-green ring-2 ring-brand-green/20"
                  : "border-light-outline-variant hover:border-brand-green"
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId="inspect-top-accent"
                  className="absolute inset-x-4 top-0 h-1 rounded-b-full bg-saffron"
                />
              )}
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {card.num}
                </span>
                <span
                  className={cn(
                    "font-mono text-mono-sm px-2 py-0.5 rounded uppercase",
                    isSelected
                      ? "bg-forest-green text-pure-white"
                      : "bg-light-surface-container text-light-on-surface-variant"
                  )}
                >
                  {isSelected ? t.home.inspectActive : card.tag}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-md text-forest-green">
                  {card.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {card.body}
                </p>
              </div>
              <Link
                href={card.href}
                className="inline-flex items-center gap-1 font-label text-label-sm text-brand-green hover:text-forest-green pt-1"
              >
                <span>{card.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function SchemeMarquee({ schemes }: { schemes: Scheme[] }) {
  const { t, locale } = useI18n();
  if (!schemes.length) return null;
  const display = schemes.slice(0, 14);

  const renderTrack = (duplicate: boolean) =>
    display.map((raw, idx) => {
      const scheme = localizeScheme(raw, locale);
      return (
        <Link
          key={`${scheme.id}-${duplicate ? "dup" : "orig"}-${idx}`}
          href={`/schemes/${scheme.id}`}
          tabIndex={duplicate ? -1 : undefined}
          aria-hidden={duplicate ? true : undefined}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:border-brand-green hover:bg-green-container/40 transition-colors shrink-0"
        >
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              scheme.level === "central" ? "bg-brand-green" : "bg-saffron"
            )}
            aria-hidden="true"
          />
          <span className="font-label text-label-md text-forest-green whitespace-nowrap">
            {scheme.name}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
            {localizeState(scheme.state, locale) || t.home.marqueeCentral}
          </span>
        </Link>
      );
    });

  return (
    <div
      className="marquee-wrapper overflow-hidden border-y border-light-outline-variant bg-pure-white py-3 select-none"
      aria-label="Popular government welfare schemes ticker"
    >
      <div className="animate-marquee flex items-center gap-4">
        {renderTrack(false)}
        <div aria-hidden="true" className="contents">
          {renderTrack(true)}
        </div>
      </div>
    </div>
  );
}

const FILMSTRIP_FRAME_THEMES: Record<
  string,
  { scene: CitizenSceneKey; accent: string; backdrop: string }
> = {
  agriculture: {
    scene: "farmer",
    accent: "text-[#A7F3D0]",
    backdrop: "from-[#143D2E] via-[#1B5740] to-[#0B1C14]",
  },
  health: {
    scene: "household",
    accent: "text-[#FDE68A]",
    backdrop: "from-[#173628] via-[#22503B] to-[#0D2118]",
  },
  education: {
    scene: "student",
    accent: "text-[#FDE68A]",
    backdrop: "from-[#35260C] via-[#4A3612] to-[#1A1307]",
  },
  women: {
    scene: "women",
    accent: "text-[#FDE68A]",
    backdrop: "from-[#1A3B2E] via-[#255442] to-[#0D1E17]",
  },
  business: {
    scene: "business",
    accent: "text-[#FDE68A]",
    backdrop: "from-[#2D220D] via-[#443312] to-[#161107]",
  },
  housing: {
    scene: "household",
    accent: "text-[#A7F3D0]",
    backdrop: "from-[#133629] via-[#1D4E3B] to-[#0A1D15]",
  },
  senior: {
    scene: "senior",
    accent: "text-[#FDE68A]",
    backdrop: "from-[#1C382B] via-[#294D3C] to-[#0E1E16]",
  },
  disability: {
    scene: "support",
    accent: "text-[#A7F3D0]",
    backdrop: "from-[#15392C] via-[#1E4F3D] to-[#0B1F17]",
  },
  employment: {
    scene: "business",
    accent: "text-[#A7F3D0]",
    backdrop: "from-[#143628] via-[#1D4C38] to-[#0B1C14]",
  },
  finance: {
    scene: "support",
    accent: "text-[#FDE68A]",
    backdrop: "from-[#2B220E] via-[#3F3114] to-[#161108]",
  },
};

export function SchemeFilmstripReel({ schemes }: { schemes: Scheme[] }) {
  const { locale, t } = useI18n();
  if (!schemes.length) return null;

  // Pick 10 visually varied scheme frames across categories for the cinema reel
  const picked: Scheme[] = [];
  const seenCats = new Set<string>();
  for (const s of schemes) {
    if (!seenCats.has(s.category.id)) {
      picked.push(s);
      seenCats.add(s.category.id);
    }
    if (picked.length >= 10) break;
  }
  const frames = picked.length >= 6 ? picked : schemes.slice(0, 10);

  const renderReel = (duplicate: boolean) =>
    frames.map((raw, idx) => {
      const s = localizeScheme(raw, locale);
      const theme =
        FILMSTRIP_FRAME_THEMES[s.category.id] ||
        FILMSTRIP_FRAME_THEMES.agriculture;
      const frameNo = String(idx + 1).padStart(2, "0");
      return (
        <Link
          key={`${s.id}-${duplicate ? "dup" : "orig"}-${idx}`}
          href={`/schemes/${s.id}`}
          tabIndex={duplicate ? -1 : undefined}
          aria-hidden={duplicate ? true : undefined}
          className="group relative w-64 sm:w-72 shrink-0 rounded-2xl border-2 border-saffron/45 hover:border-saffron bg-pure-white/15 p-2 transition-all duration-200 hover:-translate-y-1 shadow-md"
        >
          <div className="rounded-xl bg-pure-white p-3.5 flex flex-col gap-2.5 h-full border border-light-outline-variant shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold tracking-wider px-2 py-0.5 rounded bg-saffron-container text-on-saffron-container uppercase">
                #{frameNo}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-green-container text-on-green-container font-mono text-[10px] font-semibold truncate max-w-[148px]">
                {t.categories[s.category.id] || s.category.name}
              </span>
            </div>

            {/* Illustrated Scheme Picture Frame */}
            <div className="relative h-24 rounded-xl bg-light-surface-container-low border border-light-outline-variant/80 flex items-center justify-between px-3 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-saffron-container/60 blur-xl group-hover:scale-125 transition-transform duration-300"
              />
              <CitizenIllustration
                scene={theme.scene}
                className="w-16 h-16 shrink-0 drop-shadow-sm group-hover:scale-105 transition-transform duration-200"
              />
              <div className="flex flex-col items-end text-right min-w-0 pl-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-green">
                  {localizeState(s.state, locale) || t.explorer.centralGovt}
                </span>
                <span className="font-display font-bold text-sm text-forest-green line-clamp-2 leading-snug mt-0.5">
                  {s.name}
                </span>
              </div>
            </div>

            <p className="font-body text-xs text-light-on-surface-variant line-clamp-2 leading-relaxed">
              {s.description}
            </p>
          </div>
        </Link>
      );
    });

  return (
    <section
      aria-label="Continuous government scheme reel"
      className="filmstrip-wrapper relative overflow-hidden bg-forest-green dark:bg-[#0B1C14] border-y-4 border-saffron/70 dark:border-[#8EC49E]/30 py-3 select-none shadow-md"
    >
      {/* Top 35mm Cinema Sprocket Holes */}
      <div
        aria-hidden="true"
        className="filmstrip-sprockets h-3.5 w-full mb-3 opacity-95"
      />

      {/* Rolling Movie Frames */}
      <div className="overflow-hidden">
        <div className="animate-filmstrip flex items-stretch gap-4 px-2">
          {renderReel(false)}
          <div aria-hidden="true" className="contents">
            {renderReel(true)}
          </div>
        </div>
      </div>

      {/* Bottom 35mm Cinema Sprocket Holes */}
      <div
        aria-hidden="true"
        className="filmstrip-sprockets h-3.5 w-full mt-3 opacity-95"
      />
    </section>
  );
}

export function ThreeShowcaseBento({
  schemes,
}: {
  schemes: Scheme[];
  categories?: Category[];
}) {
  const { locale, setLocale, t } = useI18n();
  const sampleSchemes = schemes.slice(0, 3);
  const chips: { code: LocaleCode; word: string; sub: string }[] = [
    { code: "en", word: "English • Schemes", sub: "English" },
    { code: "hi", word: "हिन्दी • किसान", sub: "Hindi" },
    { code: "te", word: "తెలుగు • రైతు", sub: "Telugu" },
    { code: "kn", word: "ಕನ್ನಡ • ಆರೋಗ್ಯ", sub: "Kannada" },
    { code: "mr", word: "मराठी • महिला", sub: "Marathi" },
    { code: "ta", word: "தமிழ் • கல்வி", sub: "Tamil" },
    { code: "bn", word: "বাংলা • প্রকল্প", sub: "Bengali" },
    { code: "ml", word: "മലയാളം • ഭവനം", sub: "Malayalam" },
    { code: "gu", word: "ગુજરાતી • શિક્ષણ", sub: "Gujarati" },
    { code: "pa", word: "ਪੰਜਾਬੀ • ਭਲਾਈ", sub: "Punjabi" },
    { code: "or", word: "ଓଡ଼ିଆ • କୃଷି", sub: "Odia" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      {/* Card 01: Core Structured Eligibility */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18 }}
        className="bg-pure-white/95 backdrop-blur-sm rounded-2xl border border-light-outline-variant p-gutter-lg shadow-sm hover:shadow-md flex flex-col justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            {t.home.bento1Eyebrow}
          </span>
          <h3 className="font-headline text-title-lg text-forest-green">
            {t.home.bento1Title}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {t.home.bento1Desc}
          </p>
        </div>

        <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant pb-1 border-b border-light-outline-variant/60">
            <span>{t.home.bento1Dir}</span>
            <span className="px-2 py-0.5 rounded bg-green-container text-on-green-container font-semibold">
              {t.home.bento1Verified}
            </span>
          </div>
          {sampleSchemes.map((raw) => {
            const s = localizeScheme(raw, locale);
            const stLabel = localizeState(s.state, locale);
            return (
              <Link
                key={s.id}
                href={`/schemes/${s.id}`}
                className="flex items-center justify-between gap-2 py-1.5 px-2 rounded bg-pure-white border border-light-outline-variant/70 hover:border-brand-green transition-colors"
              >
                <span className="font-label text-label-md text-forest-green truncate">
                  {s.name}
                </span>
                <span className="font-mono text-mono-sm text-brand-green shrink-0">
                  {stLabel ? stLabel.slice(0, 12) : t.home.bento1Central}
                </span>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* Card 02: Orbital Interactive Ring */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18 }}
        className="bg-pure-white/95 backdrop-blur-sm rounded-2xl border border-light-outline-variant p-gutter-lg shadow-sm hover:shadow-md flex flex-col justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            {t.home.bento2Eyebrow}
          </span>
          <h3 className="font-headline text-title-lg text-forest-green">
            {t.home.bento2Title}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {t.home.bento2Desc}
          </p>
        </div>

        <Link
          href="/map"
          className="relative h-44 rounded-lg bg-forest-green text-pure-white overflow-hidden flex items-center justify-center group"
        >
          {/* Animated Orbit Rings */}
          <div
            className="absolute w-40 h-40 rounded-full border border-saffron/35 animate-orbit-slow"
            aria-hidden="true"
          >
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-saffron shadow" />
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-green-container" />
          </div>
          <div
            className="absolute w-28 h-28 rounded-full border border-green-container/40 border-dashed animate-orbit-reverse"
            aria-hidden="true"
          >
            <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-pure-white" />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-1.5 text-center px-4">
            <span className="w-11 h-11 rounded-full bg-saffron text-light-on-tertiary flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Network className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-label text-label-md text-pure-white">
              {t.home.bento2Open}
            </span>
            <span className="font-mono text-mono-sm text-[#CEFAEB]">
              {t.home.bento2ClickNode}
            </span>
          </div>
        </Link>
      </motion.div>

      {/* Card 03: Multilingual Interactive Spring Pills */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18 }}
        className="bg-pure-white/95 backdrop-blur-sm rounded-2xl border border-light-outline-variant p-gutter-lg shadow-sm hover:shadow-md flex flex-col justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            {t.home.bento3Eyebrow}
          </span>
          <h3 className="font-headline text-title-lg text-forest-green">
            {t.home.bento3Title}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {t.home.bento3Desc}
          </p>
        </div>

        <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-wrap items-center justify-center gap-2 min-h-44 content-center">
          {chips.map((chip, idx) => {
            const active = locale === chip.code;
            return (
              <motion.button
                key={chip.code}
                type="button"
                animate={{ y: idx % 2 === 0 ? [0, -3, 0] : [0, 3, 0] }}
                transition={{
                  duration: 3 + idx * 0.35,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setLocale(chip.code)}
                className={cn(
                  "px-3 py-1.5 rounded-full border font-label text-label-md shadow-xs cursor-pointer transition-colors",
                  active
                    ? "bg-forest-green text-pure-white border-forest-green"
                    : "bg-pure-white text-forest-green border-light-outline-variant hover:border-brand-green"
                )}
              >
                {chip.word}
              </motion.button>
            );
          })}
          <Link
            href="/assistant"
            className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-saffron text-light-on-tertiary font-label text-label-sm hover:bg-saffron-container transition-colors"
          >
            <Mic className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.home.bento3TryVoice}</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export function FourStepStageShowcase({
  totalSchemes,
}: {
  totalSchemes?: number;
}) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);

  const stages = [
    {
      num: 1,
      badge: t.home.stageBadges[0],
      title: t.home.step1Title,
      body: t.home.step1Body,
      stageTitle: t.home.stageTitles[0],
      stageDesc: t.home.stageDescs[0],
      href: "/assistant",
      cta: t.home.ctaVoice,
      previewTags: [t.home.trustNoAadhaar, t.home.trustVoice],
    },
    {
      num: 2,
      badge: t.home.stageBadges[1],
      title: t.home.step2EngineTitle,
      body: t.home.step2EngineBody,
      stageTitle: `${t.home.stageTitles[1]} (${totalSchemes || 108})`,
      stageDesc: t.home.stageDescs[1],
      href: "/profile",
      cta: t.home.ctaPrimary,
      previewTags: [
        t.questionnaire.tabPersonal,
        t.questionnaire.tabEconomic,
        t.questionnaire.tabEducation,
        t.questionnaire.tabAdditional,
      ],
    },
    {
      num: 3,
      badge: t.home.stageBadges[2],
      title: t.home.step2Title,
      body: t.home.step2Body,
      stageTitle: t.home.stageTitles[2],
      stageDesc: t.home.stageDescs[2],
      href: "/profile",
      cta: t.home.stageCtaInspectMatch,
      previewTags: [t.results.met, t.results.missing, t.results.unmet],
    },
    {
      num: 4,
      badge: t.home.stageBadges[3],
      title: t.home.step3Title,
      body: t.home.step3Body,
      stageTitle: t.home.stageTitles[3],
      stageDesc: t.home.stageDescs[3],
      href: "/schemes",
      cta: t.home.ctaSecondary,
      previewTags: ["myScheme.gov.in", "PM-KISAN", "NSP"],
    },
  ];

  const current = stages[step];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
      <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
        {stages.map((item, idx) => {
          const active = idx === step;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => setStep(idx)}
              className={cn(
                "text-left rounded-xl border p-gutter-md flex items-start gap-gutter-md cursor-pointer transition-all",
                active
                  ? "bg-[#153E2F] border-[#E8B75A] shadow-lg ring-2 ring-[#E8B75A]/35"
                  : "bg-[#0D1F17]/90 border-[#8EC49E]/25 hover:border-[#6EE7B7]/60 hover:bg-[#133224]"
              )}
            >
              <span
                className={cn(
                  "w-8 h-8 rounded-md flex items-center justify-center font-mono text-mono-sm font-bold shrink-0",
                  active
                    ? "bg-saffron text-[#0B1C14]"
                    : "bg-[#142F22] border border-[#8EC49E]/30 text-[#ECF4EF]"
                )}
              >
                {item.num}
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-md text-forest-green">
                  {item.title}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {item.body}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Synced Right Stage */}
      <div className="lg:col-span-7 bg-pure-white/95 backdrop-blur-md rounded-2xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-lg flex flex-col justify-between gap-gutter-lg min-h-72">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.num}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="flex flex-col justify-between gap-gutter-lg flex-1"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-container text-on-saffron-container font-mono text-mono-sm font-semibold">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{current.badge}</span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {current.num} / 4
                </span>
              </div>

              <h3 className="font-headline text-headline-md text-forest-green">
                {current.stageTitle}
              </h3>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                {current.stageDesc}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {current.previewTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-forest-green"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-surface-container flex flex-wrap items-center justify-between gap-gutter-sm">
              <Link
                href={current.href}
                className="inline-flex items-center gap-2 px-gutter-lg py-gutter-sm rounded-md bg-forest-green text-pure-white font-label text-label-lg hover:bg-brand-green transition-colors"
              >
                <span>{current.cta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/map"
                className="inline-flex items-center gap-1.5 font-label text-label-md text-brand-green hover:text-forest-green"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>{t.home.stageInspectFullMap}</span>
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function HomeCategoryExplorer({
  categories,
  schemes,
  categoryCounts,
}: {
  categories: Category[];
  schemes: Scheme[];
  categoryCounts?: Record<string, number>;
}) {
  const { t } = useI18n();
  const [activeCat, setActiveCat] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<"all" | "central" | "state">("all");

  const filtered = useMemo(() => {
    return schemes
      .filter((s) => activeCat === "all" || s.category.id === activeCat)
      .filter((s) => levelFilter === "all" || s.level === levelFilter);
  }, [activeCat, levelFilter, schemes]);

  const totalCategoryMatching = useMemo(() => {
    if (levelFilter === "all" && categoryCounts) {
      if (activeCat === "all") {
        return Object.values(categoryCounts).reduce((acc, n) => acc + n, 0);
      }
      if (categoryCounts[activeCat] !== undefined) {
        return categoryCounts[activeCat];
      }
    }
    return filtered.length;
  }, [activeCat, categoryCounts, filtered.length, levelFilter]);

  const allCategoryCount = useMemo(() => {
    if (categoryCounts) {
      if (activeCat === "all") {
        return Object.values(categoryCounts).reduce((acc, n) => acc + n, 0);
      }
      if (categoryCounts[activeCat] !== undefined) {
        return categoryCounts[activeCat];
      }
    }
    return schemes.filter((s) => activeCat === "all" || s.category.id === activeCat).length;
  }, [activeCat, categoryCounts, schemes]);

  const previewSlice = filtered.slice(0, 6);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Category Pills with Framer Motion layoutId */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveCat("all")}
          className={cn(
            "relative px-3.5 py-2 rounded-lg font-label text-label-md cursor-pointer transition-colors border",
            activeCat === "all"
              ? "text-pure-white border-forest-green"
              : "bg-pure-white text-forest-green border-light-outline-variant hover:border-brand-green"
          )}
        >
          {activeCat === "all" && (
            <motion.span
              layoutId="home-cat-tab"
              className="absolute inset-0 rounded-lg bg-forest-green -z-0"
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
            />
          )}
          <span className="relative z-10">{t.home.allSectorsBtn}</span>
        </button>

        {categories.map((cat) => {
          const isSelected = activeCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={cn(
                "relative px-3.5 py-2 rounded-lg font-label text-label-md cursor-pointer transition-colors border",
                isSelected
                  ? "text-pure-white border-forest-green"
                  : "bg-pure-white text-forest-green border-light-outline-variant hover:border-brand-green"
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId="home-cat-tab"
                  className="absolute inset-0 rounded-lg bg-forest-green -z-0"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span className="font-mono text-mono-sm opacity-75">
                  {CATEGORY_LETTERS[cat.id] || "•"}
                </span>
                <span>{t.categories[cat.id] || cat.name}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-filter Level + Count */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="inline-flex items-center gap-1.5 bg-pure-white p-1 rounded-lg border border-light-outline-variant">
          {(["all", "central", "state"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={cn(
                "px-3 py-1.5 rounded-md font-label text-label-md cursor-pointer transition-colors",
                levelFilter === lvl
                  ? "bg-green-container text-on-green-container"
                  : "text-light-on-surface-variant hover:text-forest-green"
              )}
            >
              {lvl === "all"
                ? `${t.home.allLevelPrefix} (${allCategoryCount})`
                : lvl === "central"
                  ? t.explorer.central
                  : t.explorer.state}
            </button>
          ))}
        </div>

        <Link
          href={
            activeCat === "all"
              ? `/schemes${levelFilter !== "all" ? `?level=${levelFilter}` : ""}`
              : `/schemes?category=${encodeURIComponent(activeCat)}${levelFilter !== "all" ? `&level=${levelFilter}` : ""}`
          }
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-brand-green hover:text-forest-green"
        >
          <span>{t.home.viewAllMatchingPrefix} {totalCategoryMatching} {t.home.matchingSchemesSuffix}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Animated Results Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
      >
        <AnimatePresence mode="popLayout">
          {previewSlice.map((scheme) => (
            <motion.div
              key={scheme.id}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <SchemeCard scheme={scheme} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export function FaqAccordion() {
  const { t } = useI18n();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = t.home.faqs;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
      <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
        <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
          {t.home.faqEyebrow}
        </span>
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green">
          {t.home.faqTitle}
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t.home.faqSubtitle}
        </p>
        <Link
          href="/assistant"
          className="mt-2 inline-flex items-center gap-2 px-gutter-lg py-gutter-sm rounded-md bg-forest-green text-pure-white font-label text-label-md hover:bg-brand-green w-fit transition-colors"
        >
          <CircleHelp className="w-4 h-4" aria-hidden="true" />
          <span>{t.home.faqCta}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
        {faqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className="rounded-xl border border-light-outline-variant bg-pure-white overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md text-left cursor-pointer hover:bg-light-surface-container-low/70 transition-colors"
              >
                <span className="font-title text-title-md text-forest-green">
                  {item.q}
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-brand-green shrink-0 transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="px-gutter-lg pb-gutter-md font-body text-body-md text-light-on-surface-variant border-t border-light-surface-container pt-gutter-sm">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WatermarkFooterBand({ totalSchemes }: { totalSchemes: number }) {
  const { t } = useI18n();
  return (
    <div className="border-t border-light-outline-variant bg-light-surface-container-low overflow-hidden py-gutter-xl select-none">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-wrap items-center justify-between gap-2 pb-4">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {t.home.watermarkLeft}
        </span>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">
          {t.home.watermarkRightPrefix} {totalSchemes || 108} {t.home.watermarkRightSuffix}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="text-center font-display font-bold tracking-tight text-forest-green/[0.06] dark:text-[#ECF4EF]/[0.06] leading-none"
        style={{ fontSize: "clamp(4.5rem, 15vw, 13rem)" }}
      >
        Schemely
      </div>
    </div>
  );
}
