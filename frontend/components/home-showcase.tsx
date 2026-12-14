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
import { LANGUAGES, type LocaleCode } from "@/lib/i18n/languages";
import { CitizenIllustration, type CitizenSceneKey } from "@/components/illustrations";
import { cn } from "@/lib/utils";

const CATEGORY_LETTERS: Record<string, string> = {
  agriculture: "A",
  business: "B",
  disability: "C",
  education: "D",
  employment: "E",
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
}: {
  categories: Category[];
  schemes: Scheme[];
}) {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const items = categories.slice(0, 8);
  const count = items.length || 1;
  const stepAngle = 360 / count;

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of schemes) {
      map[s.category.id] = (map[s.category.id] || 0) + 1;
    }
    return map;
  }, [schemes]);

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
      className="relative bg-pure-white rounded-xl border border-light-outline-variant p-gutter-md md:p-gutter-lg shadow-sm overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-gutter-sm border-b border-light-surface-container">
        <div className="inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" aria-hidden="true" />
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            3D CATEGORY CAROUSEL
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
            <span>{paused ? "Paused" : "Hover to pause"}</span>
          </button>
        </div>
      </div>

      {/* True 3D Carousel Stage */}
      <div
        className="relative h-64 sm:h-72 flex items-center justify-center select-none my-gutter-sm"
        style={{ perspective: "1100px" }}
      >
        <div
          className="relative w-44 h-52 sm:w-48 sm:h-56 transition-transform duration-700 ease-out"
          style={{
            transformStyle: "preserve-3d",
            transform: `translateZ(-215px) rotateY(${activeIndex === 0 ? 0 : -activeIndex * stepAngle}deg)`,
          }}
        >
          {items.map((cat, idx) => {
            const angle = idx * stepAngle;
            const isActive = idx === activeIndex;
            const letter = CATEGORY_LETTERS[cat.id] || String.fromCharCode(65 + idx);
            const catCount = countsByCategory[cat.id] || 0;
            const scene = CATEGORY_SCENES[cat.id] || "support";
            const label = t.categories[cat.id] || cat.name;

            return (
              <Link
                key={cat.id}
                href={`/schemes?category=${encodeURIComponent(cat.id)}`}
                onClick={(e) => {
                  if (!isActive) {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                style={{
                  transform: `rotateY(${angle}deg) translateZ(215px)`,
                  backfaceVisibility: "hidden",
                }}
                className={cn(
                  "absolute inset-0 rounded-xl p-4 flex flex-col justify-between border transition-all duration-300 shadow-md",
                  isActive
                    ? "bg-forest-green text-pure-white border-saffron/70 shadow-xl ring-2 ring-saffron/30"
                    : "bg-light-surface-container-low text-forest-green border-light-outline-variant/90 hover:border-brand-green opacity-95"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded font-mono text-mono-sm font-semibold",
                      isActive
                        ? "bg-saffron text-light-on-tertiary"
                        : "bg-green-container text-on-green-container"
                    )}
                  >
                    {letter} · {catCount}
                  </span>
                  <CitizenIllustration scene={scene} className="w-10 h-10" />
                </div>

                <div className="flex flex-col gap-1">
                  <span
                    className={cn(
                      "font-label text-label-sm uppercase tracking-wider",
                      isActive ? "text-saffron" : "text-brand-green"
                    )}
                  >
                    {t.home.catEyebrow}
                  </span>
                  <span className="font-headline text-title-md leading-snug line-clamp-2">
                    {label}
                  </span>
                </div>

                <div
                  className={cn(
                    "inline-flex items-center gap-1 font-label text-label-sm pt-2 border-t",
                    isActive
                      ? "border-pure-white/15 text-saffron"
                      : "border-light-outline-variant/60 text-brand-green"
                  )}
                >
                  <span>{t.explorer.schemeDetails}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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

      {/* Bottom Active Strip */}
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
        <Link
          href={`/schemes?category=${encodeURIComponent(activeCategory.id)}`}
          className="inline-flex items-center gap-1 font-label text-label-md text-brand-green hover:text-forest-green shrink-0"
        >
          <span>Explore</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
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
      tag: "ACTIVE",
      title: "Visual Scheme Map",
      body: "Explore all welfare programmes visually across central ministries and states—zero hidden conditions.",
      href: "/map",
      cta: "Open Visual Scheme Map",
    },
    {
      num: "02",
      tag: "INSPECT",
      title: "5-Step Eligibility Engine",
      body: "Deterministic age, income, state, landholding, education, and household rules check every scheme accurately.",
      href: "/profile",
      cta: t.home.ctaPrimary,
    },
    {
      num: "03",
      tag: "INSPECT",
      title: "Explainable Rule Breakdown",
      body: "Clearly shows Met, Missing, and Unmet conditions so you always understand why a scheme matches.",
      href: "/profile",
      cta: "Check Conditions",
    },
    {
      num: "04",
      tag: "INSPECT",
      title: "11-Language AI Voice Agent",
      body: "Speak naturally in Hindi, Telugu, Tamil, Kannada, or English to extract your profile hands-free.",
      href: "/assistant",
      cta: t.home.ctaVoice,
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
                  {isSelected ? "ACTIVE" : card.tag}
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
  if (!schemes.length) return null;
  const display = schemes.slice(0, 14);
  const doubled = [...display, ...display];

  return (
    <div
      className="marquee-wrapper overflow-hidden border-y border-light-outline-variant bg-pure-white py-3 select-none"
      aria-label="Popular government welfare schemes ticker"
    >
      <div className="animate-marquee flex items-center gap-4">
        {doubled.map((scheme, idx) => (
          <Link
            key={`${scheme.id}-${idx}`}
            href={`/schemes/${scheme.id}`}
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
              {scheme.state || "Central"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ThreeShowcaseBento({
  schemes,
  categories,
}: {
  schemes: Scheme[];
  categories: Category[];
}) {
  const { locale, setLocale } = useI18n();
  const sampleSchemes = schemes.slice(0, 3);
  const chips: { code: LocaleCode; word: string; sub: string }[] = [
    { code: "hi", word: "हिन्दी • किसान", sub: "Hindi" },
    { code: "te", word: "తెలుగు • రైతు", sub: "Telugu" },
    { code: "ta", word: "தமிழ் • கல்வி", sub: "Tamil" },
    { code: "kn", word: "ಕನ್ನಡ • ಆರೋಗ್ಯ", sub: "Kannada" },
    { code: "mr", word: "मराठी • महिला", sub: "Marathi" },
    { code: "bn", word: "বাংলা • প্রকল্প", sub: "Bengali" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      {/* Card 01: Core Structured Eligibility */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18 }}
        className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            01 · CORE ENGINE
          </span>
          <h3 className="font-headline text-title-lg text-forest-green">
            Real rules, zero guesswork
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Every programme is checked against deterministic age, income, state, and category thresholds.
          </p>
        </div>

        <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant pb-1 border-b border-light-outline-variant/60">
            <span>SCHEME DIRECTORY</span>
            <span className="px-2 py-0.5 rounded bg-green-container text-on-green-container font-semibold">
              VERIFIED
            </span>
          </div>
          {sampleSchemes.map((s) => (
            <Link
              key={s.id}
              href={`/schemes/${s.id}`}
              className="flex items-center justify-between gap-2 py-1.5 px-2 rounded bg-pure-white border border-light-outline-variant/70 hover:border-brand-green transition-colors"
            >
              <span className="font-label text-label-md text-forest-green truncate">
                {s.name}
              </span>
              <span className="font-mono text-mono-sm text-brand-green shrink-0">
                {s.state ? s.state.slice(0, 10) : "CENTRAL"}
              </span>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Card 02: Orbital Interactive Ring */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18 }}
        className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            02 · 360° PERSPECTIVE
          </span>
          <h3 className="font-headline text-title-lg text-forest-green">
            Explore all {categories.length || 10} sectors visually
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Jump into our interactive node map connecting central ministries and state departments.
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
              Open Visual Map →
            </span>
            <span className="font-mono text-mono-sm text-green-container">
              Click any node to inspect
            </span>
          </div>
        </Link>
      </motion.div>

      {/* Card 03: Multilingual Interactive Spring Pills */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18 }}
        className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            03 · SPEAK YOUR LANGUAGE
          </span>
          <h3 className="font-headline text-title-lg text-forest-green">
            Instant switch across {LANGUAGES.length} languages
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Click any regional pill below to switch the interface language immediately or speak in it.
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
            <span>Try Voice Assistant</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export function FourStepStageShowcase({
  totalSchemes,
}: {
  totalSchemes: number;
}) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);

  const stages = [
    {
      num: 1,
      badge: "STEP 1 · VOICE OR FORM",
      title: t.home.step1Title,
      body: t.home.step1Body,
      stageTitle: "Multilingual Citizen Profile Capture",
      stageDesc:
        "Speak naturally in Hindi, Telugu, Tamil, Kannada, English, or any of 11 languages—or fill five simple sections with zero Aadhaar required.",
      href: "/assistant",
      cta: t.home.ctaVoice,
      previewTags: ["No Aadhaar Needed", "11 Indian Languages", "Voice & Text"],
    },
    {
      num: 2,
      badge: "STEP 2 · RULE ENGINE",
      title: "Answer 5 Guided Household Steps",
      body: "Personal, economic, agriculture, education, and social categories evaluated deterministically.",
      stageTitle: "Live PostgreSQL Eligibility Evaluation",
      stageDesc: `All ${totalSchemes || 34} central and state welfare programmes are ranked into Likely Eligible, Needs Info, and Not Eligible buckets.`,
      href: "/profile",
      cta: t.home.ctaPrimary,
      previewTags: ["Step 1 Personal", "Step 2 Economic", "Step 3 Education", "Step 4 Additional"],
    },
    {
      num: 3,
      badge: "STEP 3 · EXPLAINABLE AI",
      title: t.home.step2Title,
      body: t.home.step2Body,
      stageTitle: "Condition-by-Condition Transparency",
      stageDesc:
        "Every matched scheme opens an explainable checklist showing exact conditions Met, Missing, and Unmet.",
      href: "/profile",
      cta: "Inspect Live Matching",
      previewTags: ["Met ✓", "Missing ?", "Unmet ✕"],
    },
    {
      num: 4,
      badge: "STEP 4 · OFFICIAL PORTALS",
      title: t.home.step3Title,
      body: t.home.step3Body,
      stageTitle: "Direct Verified Government Portals",
      stageDesc:
        "Review required document checklists and follow official government portal links to submit confidently.",
      href: "/schemes",
      cta: t.home.ctaSecondary,
      previewTags: ["myScheme.gov.in", "PM-KISAN Portal", "National Scholarship Portal"],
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
                  ? "bg-pure-white border-forest-green shadow-md ring-1 ring-forest-green/15"
                  : "bg-light-surface-container-low/80 border-light-outline-variant hover:border-brand-green hover:bg-pure-white"
              )}
            >
              <span
                className={cn(
                  "w-8 h-8 rounded-md flex items-center justify-center font-mono text-mono-sm font-bold shrink-0",
                  active
                    ? "bg-saffron text-light-on-tertiary"
                    : "bg-pure-white border border-light-outline-variant text-forest-green"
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
      <div className="lg:col-span-7 bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col justify-between gap-gutter-lg min-h-72">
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
                <span>Inspect Full Map</span>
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
}: {
  categories: Category[];
  schemes: Scheme[];
}) {
  const { t } = useI18n();
  const [activeCat, setActiveCat] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<"all" | "central" | "state">("all");

  const filtered = useMemo(() => {
    return schemes
      .filter((s) => activeCat === "all" || s.category.id === activeCat)
      .filter((s) => levelFilter === "all" || s.level === levelFilter);
  }, [activeCat, levelFilter, schemes]);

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
          <span className="relative z-10">All {categories.length} Sectors</span>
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
                ? `All (${schemes.filter((s) => activeCat === "all" || s.category.id === activeCat).length})`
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
          <span>View all {filtered.length} matching schemes</span>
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
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: "Do I need an Aadhaar card, PAN, or login to check eligibility?",
      a: "No. Schemely is 100% session-based and privacy-first. Your age, state, income, and household details are checked in real time without storing identity documents or personal voice recordings.",
    },
    {
      q: "How does Schemely determine if I am Likely Eligible or Possibly Eligible?",
      a: "Every programme in our catalog encodes structured rules (for example: age range, annual household income cap, state residence, student or farmer criteria). Every condition evaluates transparently as Met, Missing, or Unmet.",
    },
    {
      q: "Can I use Hindi or regional Indian languages by voice?",
      a: "Yes. You can switch the entire interface across 11 Indian languages at any time and speak or type naturally in Hindi, Hinglish, Telugu, Tamil, Kannada, Marathi, Bengali, Malayalam, Gujarati, Punjabi, Odia, or English.",
    },
    {
      q: "Where do I actually submit my scheme application?",
      a: "Every scheme page includes a verified document checklist and official portal reference (such as myScheme.gov.in, PM-KISAN, or state scholarship portals) so you apply directly through official government channels.",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
      <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
        <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
          CLARITY & TRANSPARENCY
        </span>
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green">
          Before you apply
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          How Schemely evaluates welfare eligibility honestly without collecting Aadhaar or private documents.
        </p>
        <Link
          href="/assistant"
          className="mt-2 inline-flex items-center gap-2 px-gutter-lg py-gutter-sm rounded-md bg-forest-green text-pure-white font-label text-label-md hover:bg-brand-green w-fit transition-colors"
        >
          <CircleHelp className="w-4 h-4" aria-hidden="true" />
          <span>Ask Schemely AI Voice</span>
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
  return (
    <div className="border-t border-light-outline-variant bg-light-surface-container-low overflow-hidden py-gutter-xl select-none">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-wrap items-center justify-between gap-2 pb-4">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Schemely — Citizen Welfare Taxonomy & Explainable Eligibility Engine
        </span>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">
          10 Categories · 11 Languages · {totalSchemes || 34} Verified Catalog Schemes
        </span>
      </div>
      <div
        aria-hidden="true"
        className="text-center font-display font-bold tracking-tight text-forest-green/[0.06] leading-none"
        style={{ fontSize: "clamp(4.5rem, 15vw, 13rem)" }}
      >
        Schemely
      </div>
    </div>
  );
}
