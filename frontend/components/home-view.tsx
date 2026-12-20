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
  SchemeFilmstripReel,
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
  categoryCounts,
}: {
  featured: Scheme[];
  allSchemes?: Scheme[];
  categories: Category[];
  totalSchemes: number;
  categoryCounts?: Record<string, number>;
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
      {/* Hero Section with Striking Spotlight Opening + 3D Rotating Category Carousel */}
      <section className="relative overflow-hidden py-section-sm md:py-20">
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.65, opacity: 0 }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.52, 0.35] }}
          transition={{
            scale: { duration: 9, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 1.1, ease: "easeOut" },
          }}
          className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-green-container blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.65, opacity: 0 }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.28, 0.45, 0.28] }}
          transition={{
            scale: { duration: 11, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 1.2, ease: "easeOut" },
          }}
          className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-saffron-container blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-gutter-md md:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Left Hero Copy & Dynamic Slot */}
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-md">
            <HeroEntrance delay={0}>
              <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-pure-white/90 backdrop-blur-md border border-light-outline-variant shadow-sm">
                <span className="font-mono text-mono-sm px-2.5 py-0.5 rounded-full bg-saffron text-light-on-tertiary font-semibold">
                  {t.home.liveTag}
                </span>
                <span className="font-mono text-mono-sm text-forest-green">
                  {totalSchemes || 108} {t.home.schemesUpper} · {categories.length || 10} {t.home.sectorsUpper} · 11 {t.home.languagesUpper}
                </span>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.05}>
              <h1 className="font-display text-display-lg-mobile md:text-[54px] md:leading-[60px] tracking-tight text-forest-green text-balance">
                {t.home.heroTitle}
              </h1>
            </HeroEntrance>

            {/* Cycling Action Strip inspired by CompassMap */}
            <HeroEntrance delay={0.1}>
              <div className="flex flex-wrap items-center gap-2 font-headline text-title-md md:text-title-lg text-forest-green">
                <span>{t.home.stopGuessing}</span>{" "}
                <CyclingAccentWord words={t.home.cyclingWords} />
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
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-xl bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-md"
                  >
                    <span>{t.home.ctaPrimary}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/map"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-xl bg-pure-white/90 backdrop-blur-md text-forest-green border-2 border-forest-green font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-xs"
                  >
                    <Network className="w-4 h-4 text-brand-green" aria-hidden="true" />
                    <span>{t.home.openVisualMap}</span>
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/assistant"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-xl bg-saffron text-light-on-tertiary font-label text-label-lg hover:bg-saffron-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-md"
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
            <HeroCarousel3D
              categories={categories}
              schemes={catalogSchemes}
              categoryCounts={categoryCounts}
            />

            {totalSchemes > 0 && (
              <div
                aria-label={t.home.catalogStatsLabel}
                className="bg-pure-white/90 backdrop-blur-md rounded-2xl border border-light-outline-variant px-gutter-lg py-gutter-md grid grid-cols-3 gap-gutter-sm text-center shadow-sm"
              >
                <div>
                  <div className="font-display font-bold text-headline-md text-forest-green">
                    <AnimatedCounter value={totalSchemes} />
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    {t.home.schemesInCatalog}
                  </div>
                </div>
                <div>
                  <div className="font-display font-bold text-headline-md text-forest-green">
                    <AnimatedCounter value={categories.length || 10} />
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    {t.home.categoriesCount}
                  </div>
                </div>
                <div>
                  <div className="font-display font-bold text-headline-md text-forest-green">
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

      {/* Vintage Cinema Filmstrip Reel — Continuous Government Scheme Picture Frames */}
      <SchemeFilmstripReel schemes={catalogSchemes} />

      {/* Why Zero Guesswork + 4 Interactive Inspect Cards */}
      <section className="py-gutter-xl border-t border-light-outline-variant bg-light-surface-container-low/80">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          <FadeIn>
            <div className="bg-pure-white/90 backdrop-blur-md rounded-2xl border border-light-outline-variant p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center shadow-sm">
              <div className="lg:col-span-5 flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
                  {t.home.clarityEyebrow}
                </span>
                <h2 className="font-display font-bold text-headline-md text-forest-green">
                  {t.home.clarityTitle}
                </h2>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
                {t.home.clarityBullets.map((bullet) => (
                  <div key={bullet} className="flex items-start gap-2">
                    <span className="text-brand-green font-bold">✓</span>
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          <InteractiveInspectDeck />
        </div>
      </section>

      {/* Infinite Smooth Scheme Marquee */}
      <SchemeMarquee schemes={catalogSchemes} />

      {/* Centered Editorial + 3 Interactive Animated Micro-Showcase Bento Cards */}
      <section className="py-section-sm md:py-20">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <FadeIn className="text-center max-w-3xl mx-auto flex flex-col items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
              {t.home.mappedEyebrow}
            </span>
            <h2 className="font-display font-bold text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
              {t.home.mappedTitle}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {t.home.mappedSubtitle}
            </p>
          </FadeIn>

          <ThreeShowcaseBento schemes={catalogSchemes} categories={categories} />
        </div>
      </section>

      {/* Deep-Forest Botanical Dark Contrast Showcase Band (KhetSetu-inspired) */}
      <section
        id="how-it-works"
        className="dark-section relative overflow-hidden py-section-sm md:py-20 bg-[#0B1C14] dark:bg-[#050E0A] text-[#ECF4EF] border-y border-[#8EC49E]/20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-1/4 w-96 h-96 rounded-full bg-[#22845E]/20 blur-3xl"
        />
        <div className="relative max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <FadeIn className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-mono text-mono-sm text-[#6EE7B7] uppercase tracking-wider">
              {t.home.howEyebrow}
            </span>
            <h2 className="font-display font-bold text-headline-lg-mobile md:text-headline-lg text-[#F0F7F4] text-balance">
              {t.home.howTitle}
            </h2>
            <p className="font-body text-body-md text-[#A5C0B2] text-pretty">
              {t.home.howSubtitle}
            </p>
          </FadeIn>

          <FourStepStageShowcase totalSchemes={totalSchemes} />
        </div>
      </section>

      {/* Interactive Category Explorer right on Home */}
      <section
        id="categories"
        className="py-section-sm md:py-20 bg-light-surface-container-low/70 border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
                {t.home.catEyebrow}
              </span>
              <h2 className="font-display font-bold text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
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
            <HomeCategoryExplorer
              categories={categories}
              schemes={catalogSchemes}
              categoryCounts={categoryCounts}
            />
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

      {/* Citizen Scenes Illustrated Strip */}
      <section className="py-section-sm md:py-16">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
                {t.home.scenesEyebrow}
              </span>
              <h2 className="font-display font-bold text-headline-md text-forest-green">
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
                  className="h-full bg-pure-white/95 rounded-2xl border border-light-outline-variant p-gutter-md flex flex-col items-center text-center gap-gutter-sm hover:border-brand-green hover:shadow-md transition-all duration-state-change"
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

      {/* FAQ Accordion */}
      <section className="py-section-sm md:py-16 bg-pure-white/70 dark:bg-[#0D1F17]/90 border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
          <FaqAccordion />
        </div>
      </section>

      {/* Bold Warm-Gold Editorial CTA Banner (KhetSetu-inspired highlight block) */}
      <section className="py-section-sm md:py-20">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
          <FadeIn>
            <div className="bg-gradient-to-br from-[#D99B26] via-[#E8B75A] to-[#F2C977] dark:from-[#12261E] dark:via-[#163026] dark:to-[#1F2414] text-[#0B1C14] dark:text-[#F0F6F3] rounded-3xl p-gutter-xl md:p-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl shadow-2xl border border-[#C98F22]/40 dark:border-[#EAB308]/35">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span className="font-mono text-mono-sm font-semibold text-[#123C32] dark:text-[#FCD34D] uppercase tracking-wider">
                  {t.home.ctaBannerEyebrow}
                </span>
                <h2 className="font-display font-bold text-headline-lg-mobile md:text-headline-lg text-[#0B1C14] dark:text-[#FFFFFF] text-balance">
                  {t.home.ctaBannerTitle}
                </h2>
                <p className="font-body text-body-md text-[#1E352B] dark:text-[#A2B8AE] text-pretty">
                  {t.home.ctaBannerBody}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
                <Link
                  href="/assistant"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-xl bg-[#0B1C14] dark:bg-[#10B981] text-pure-white dark:text-[#042419] font-label text-label-lg hover:bg-[#123C32] dark:hover:bg-[#34D399] transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1C14] shadow-md"
                >
                  <Mic className="w-4 h-4 text-[#E8B75A] dark:text-[#042419]" aria-hidden="true" />
                  <span>{t.home.ctaVoice}</span>
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-xl bg-pure-white/95 dark:bg-[#182620] border border-[#0B1C14]/15 dark:border-[#6EE7B7]/30 text-[#0B1C14] dark:text-[#F0F6F3] font-label text-label-lg hover:bg-light-surface dark:hover:bg-[#1F312A] transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1C14] shadow-sm"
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
