"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Globe,
  Mic,
  Network,
  ShieldCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import type { Category, Scheme } from "@/lib/api";
import { SchemeCard } from "@/components/catalog";
import { EmptyState } from "@/components/states";
import { useI18n } from "@/components/i18n-provider";
import {
  AnimatedCounter,
  CyclingAccentWord,
  FadeIn,
  HeroEntrance,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion";
import {
  FaqAccordion,
  FourStepStageShowcase,
  HeroCarousel3D,
  HomeCategoryExplorer,
  InteractiveInspectDeck,
  SchemeMarquee,
  ThreeShowcaseBento,
  WatermarkFooterBand,
} from "@/components/home-showcase";
import {
  CitizenIllustration,
  type CitizenSceneKey,
} from "@/components/illustrations";

export function HomeView({
  featured,
  allSchemes = [],
  categories,
  totalSchemes,
}: {
  featured: Scheme[];
  allSchemes?: Scheme[];
  categories: Category[];
  totalSchemes: number;
}) {
  const { t } = useI18n();
  const catalogSchemes = allSchemes.length > 0 ? allSchemes : featured;

  const scenes: { key: CitizenSceneKey; label: string; category: string }[] = [
    { key: "farmer", label: t.home.sceneFarmer, category: "agriculture" },
    { key: "student", label: t.home.sceneStudent, category: "education" },
    { key: "women", label: t.home.sceneWomen, category: "women" },
    { key: "senior", label: t.home.sceneSenior, category: "senior" },
    { key: "business", label: t.home.sceneBusiness, category: "business" },
    { key: "household", label: t.home.sceneHousehold, category: "housing" },
    { key: "support", label: t.home.sceneSupport, category: "finance" },
  ];

  return (
    <>
      {/* Hero Section with Animated Cycling Pill + 3D Rotating Category Carousel */}
      <section className="relative overflow-hidden py-section-sm md:py-16">
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.48, 0.3] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-green-container blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.1, 1], opacity: [0.25, 0.42, 0.25] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-saffron-container blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-gutter-md md:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Left Hero Copy & Dynamic Slot */}
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-md">
            <HeroEntrance delay={0}>
              <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-pure-white border border-light-outline-variant shadow-xs">
                <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-saffron text-light-on-tertiary font-semibold">
                  LIVE
                </span>
                <span className="font-mono text-mono-sm text-forest-green">
                  {totalSchemes || 34} SCHEMES · {categories.length || 10} SECTORS · 11 LANGUAGES
                </span>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.05}>
              <h1 className="font-display text-display-lg-mobile md:text-[46px] md:leading-[52px] text-forest-green text-balance">
                {t.home.heroTitle}
              </h1>
            </HeroEntrance>

            {/* Cycling Action Strip inspired by CompassMap */}
            <HeroEntrance delay={0.1}>
              <div className="flex flex-wrap items-center gap-2 font-headline text-title-md md:text-title-lg text-forest-green">
                <span>Stop guessing and start</span>
                <CyclingAccentWord
                  words={[
                    "discovering",
                    "qualifying",
                    "verifying",
                    "claiming",
                  ]}
                />
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.14}>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                {t.home.heroSubtitle}
              </p>
            </HeroEntrance>

            {/* Hero CTAs */}
            <HeroEntrance delay={0.18} className="w-full">
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm">
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/profile"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-sm"
                  >
                    <span>{t.home.ctaPrimary}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/map"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-pure-white text-forest-green border-2 border-forest-green font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-xs"
                  >
                    <Network className="w-4 h-4 text-brand-green" aria-hidden="true" />
                    <span>Open Visual Map</span>
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/assistant"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-saffron text-light-on-tertiary font-label text-label-lg hover:bg-saffron-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-sm"
                  >
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>{t.home.ctaVoice}</span>
                  </Link>
                </motion.div>
              </div>
            </HeroEntrance>

            {/* Trust Stats */}
            <HeroEntrance delay={0.22}>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs text-light-on-surface-variant">
                <div className="inline-flex items-center gap-gutter-xs">
                  <ShieldCheck className="w-4 h-4 text-brand-green shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm">{t.home.trustNoAadhaar}</span>
                </div>
                <div className="inline-flex items-center gap-gutter-xs">
                  <Clock className="w-4 h-4 text-brand-green shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm">{t.home.trustFiveSteps}</span>
                </div>
                <div className="inline-flex items-center gap-gutter-xs">
                  <Globe className="w-4 h-4 text-brand-green shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm">{t.home.trustVoice}</span>
                </div>
              </div>
            </HeroEntrance>
          </div>

          {/* Right Column: Interactive 3D Rotating Category Carousel */}
          <HeroEntrance delay={0.14} className="lg:col-span-6 flex flex-col gap-gutter-md">
            <HeroCarousel3D categories={categories} schemes={catalogSchemes} />

            {totalSchemes > 0 && (
              <div
                aria-label={t.home.catalogStatsLabel}
                className="bg-pure-white rounded-xl border border-light-outline-variant px-gutter-lg py-gutter-md grid grid-cols-3 gap-gutter-sm text-center shadow-xs"
              >
                <div>
                  <div className="font-headline text-title-lg text-forest-green">
                    <AnimatedCounter value={totalSchemes} />
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    {t.home.schemesInCatalog}
                  </div>
                </div>
                <div>
                  <div className="font-headline text-title-lg text-forest-green">
                    <AnimatedCounter value={categories.length || 10} />
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    {t.home.categoriesCount}
                  </div>
                </div>
                <div>
                  <div className="font-headline text-title-lg text-forest-green">
                    <AnimatedCounter value={11} />
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    {t.home.languagesCount}
                  </div>
                </div>
              </div>
            )}
          </HeroEntrance>
        </div>
      </section>

      {/* Why Zero Guesswork + 4 Interactive Inspect Cards */}
      <section className="py-gutter-xl border-t border-light-outline-variant bg-light-surface-container-low/80">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          <FadeIn>
            <div className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center shadow-xs">
              <div className="lg:col-span-5 flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
                  BUILT FOR CLARITY & ACCESS
                </span>
                <h2 className="font-headline text-headline-md text-forest-green">
                  Transparent welfare matching — zero black-box guesses
                </h2>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
                <div className="flex items-start gap-2">
                  <span className="text-brand-green font-bold">✓</span>
                  <span>Compares central & state schemes cleanly without ads or agents.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-brand-green font-bold">✓</span>
                  <span>Explainable Met, Missing, and Unmet condition checklists.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-brand-green font-bold">✓</span>
                  <span>11 Indian languages + neural voice replies across devices.</span>
                </div>
              </div>
            </div>
          </FadeIn>

          <InteractiveInspectDeck />
        </div>
      </section>

      {/* Infinite Smooth Scheme Marquee */}
      <SchemeMarquee schemes={catalogSchemes} />

      {/* Centered Editorial + 3 Interactive Animated Micro-Showcase Bento Cards */}
      <section className="py-section-sm md:py-16">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <FadeIn className="text-center max-w-3xl mx-auto flex flex-col items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
              DESIGNED FOR EVERY CITIZEN
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
              Schemely maps real welfare programmes, not hype.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Explore {categories.length || 10} categories, test eligibility in 5 quick steps or by speaking in your mother tongue, and apply with official portal links.
            </p>
          </FadeIn>

          <ThreeShowcaseBento schemes={catalogSchemes} categories={categories} />
        </div>
      </section>

      {/* Citizen Scenes Illustrated Strip */}
      <section className="py-section-sm bg-light-surface-container-low border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                {t.home.scenesEyebrow}
              </span>
              <h2 className="font-headline text-headline-md text-forest-green">
                {t.home.scenesTitle}
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              {t.home.scenesSubtitle}
            </p>
          </FadeIn>

          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-md">
            {scenes.map((scene) => (
              <StaggerItem key={scene.key}>
                <Link
                  href={`/schemes?category=${scene.category}`}
                  className="h-full bg-pure-white rounded-lg border border-light-outline-variant p-gutter-md flex flex-col items-center text-center gap-gutter-sm hover:border-brand-green shadow-xs transition-colors duration-state-change"
                >
                  <CitizenIllustration scene={scene.key} />
                  <span className="font-label text-label-md text-forest-green">
                    {scene.label}
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Interactive 4-Step Synced Showcase ("How Schemely Works") */}
      <section id="how-it-works" className="py-section-sm md:py-16">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <FadeIn className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
              {t.home.howEyebrow}
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
              {t.home.howTitle}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {t.home.howSubtitle}
            </p>
          </FadeIn>

          <FourStepStageShowcase totalSchemes={totalSchemes} />
        </div>
      </section>

      {/* Interactive Category Explorer right on Home */}
      <section
        id="categories"
        className="py-section-sm md:py-16 bg-light-surface-container-low border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                {t.home.catEyebrow}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                {t.home.catTitle}
              </h2>
            </div>
            <Link
              href="/schemes"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-forest-green hover:text-brand-green shrink-0"
            >
              <span>{t.home.ctaSecondary}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </FadeIn>

          {categories.length > 0 && catalogSchemes.length > 0 ? (
            <HomeCategoryExplorer categories={categories} schemes={catalogSchemes} />
          ) : (
            <EmptyState
              title={t.states.errorTitle}
              description={t.states.errorDesc}
              actionLabel={t.home.ctaSecondary}
              actionHref="/schemes"
            />
          )}
        </div>
      </section>

      {/* Featured Programmes */}
      {featured.length > 0 && (
        <section id="featured-schemes" className="py-section-sm md:py-16">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
            <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                  {t.home.featuredEyebrow}
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                  {t.home.featuredTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t.home.featuredSubtitle}
                </p>
              </div>
              <Link
                href="/schemes?sort=featured"
                className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-forest-green hover:text-brand-green shrink-0"
              >
                <span>{t.home.viewAll}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </FadeIn>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {featured.map((scheme) => (
                <StaggerItem key={scheme.id} className="h-full">
                  <SchemeCard scheme={scheme} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* FAQ Accordion */}
      <section className="py-section-sm md:py-16 bg-pure-white border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
          <FaqAccordion />
        </div>
      </section>

      {/* Bold Editorial CTA Banner */}
      <section className="py-section-sm md:py-16">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
          <FadeIn>
            <div className="bg-forest-green text-light-on-primary rounded-xl p-gutter-xl md:p-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl shadow-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span className="font-label text-label-md text-saffron uppercase tracking-wider">
                  {t.home.ctaBannerEyebrow}
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-pure-white text-balance">
                  {t.home.ctaBannerTitle}
                </h2>
                <p className="font-body text-body-md text-light-inverse-primary text-pretty">
                  {t.home.ctaBannerBody}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <Link
                  href="/assistant"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-saffron text-light-on-tertiary font-label text-label-lg hover:bg-saffron-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pure-white"
                >
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>{t.home.ctaVoice}</span>
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-pure-white text-forest-green font-label text-label-lg hover:bg-light-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pure-white"
                >
                  <span>{t.home.ctaPrimary}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <WatermarkFooterBand totalSchemes={totalSchemes} />
    </>
  );
}
