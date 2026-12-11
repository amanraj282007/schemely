"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  Clock,
  Globe,
  ListChecks,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import type { Category, Scheme } from "@/lib/api";
import { CategoryIcon, SchemeCard } from "@/components/catalog";
import { EmptyState } from "@/components/states";
import { useI18n } from "@/components/i18n-provider";
import {
  AnimatedCounter,
  FadeIn,
  HeroEntrance,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion";
import {
  CitizenIllustration,
  type CitizenSceneKey,
} from "@/components/illustrations";

export function HomeView({
  featured,
  categories,
  totalSchemes,
}: {
  featured: Scheme[];
  categories: Category[];
  totalSchemes: number;
}) {
  const { t } = useI18n();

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
      {/* Hero Section */}
      <section className="relative overflow-hidden py-section-sm md:py-section-lg bg-light-surface">
        {/* Subtle animated botanical gradient accents */}
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.06, 1], opacity: [0.35, 0.5, 0.35] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-green-container blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.45, 0.3] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-saffron-container blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-gutter-md md:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Hero Copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg">
            <HeroEntrance delay={0}>
              <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-pure-white border border-light-outline-variant shadow-sm">
                <span className="inline-flex items-center gap-gutter-xs" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-saffron" />
                  <span className="w-2 h-2 rounded-full bg-brand-green" />
                </span>
                <span className="font-label text-label-md text-forest-green">
                  {t.home.eyebrow}
                </span>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.06}>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-forest-green text-balance">
                {t.home.heroTitle}
              </h1>
            </HeroEntrance>

            <HeroEntrance delay={0.12}>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                {t.home.heroSubtitle}
              </p>
            </HeroEntrance>

            {/* Hero CTAs */}
            <HeroEntrance delay={0.18} className="w-full">
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm">
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.99 }}>
                  <Link
                    href="/profile"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-sm"
                  >
                    <span>{t.home.ctaPrimary}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.99 }}>
                  <Link
                    href="/assistant"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-saffron text-light-on-tertiary font-label text-label-lg hover:bg-saffron-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-sm"
                  >
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>{t.home.ctaVoice}</span>
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.99 }}>
                  <Link
                    href="/schemes"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-pure-white text-forest-green border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low hover:border-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
                  >
                    <span>{t.home.ctaSecondary}</span>
                  </Link>
                </motion.div>
              </div>
            </HeroEntrance>

            {/* Trust & Verified Stats */}
            <HeroEntrance delay={0.24}>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs text-light-on-surface-variant">
                <div className="inline-flex items-center gap-gutter-xs">
                  <ShieldCheck
                    className="w-4 h-4 text-brand-green shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-body text-body-sm">
                    {t.home.trustNoAadhaar}
                  </span>
                </div>
                <div className="inline-flex items-center gap-gutter-xs">
                  <Clock
                    className="w-4 h-4 text-brand-green shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-body text-body-sm">
                    {t.home.trustFiveSteps}
                  </span>
                </div>
                <div className="inline-flex items-center gap-gutter-xs">
                  <Globe
                    className="w-4 h-4 text-brand-green shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-body text-body-sm">
                    {t.home.trustVoice}
                  </span>
                </div>
              </div>
            </HeroEntrance>
          </div>

          {/* Hero Illustration */}
          <HeroEntrance delay={0.14} className="lg:col-span-6">
            <div className="relative bg-pure-white rounded-xl border border-light-outline-variant p-gutter-sm md:p-gutter-md shadow-sm">
              <img
                src="/images/hero-illustration.png"
                alt="Editorial illustration showing Indian citizens including farmers, students, mothers, and senior citizens navigating government schemes"
                className="w-full h-auto rounded-lg object-cover aspect-[4/3]"
              />
              <div className="mt-gutter-md px-gutter-sm pb-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-brand-green shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-md text-forest-green">
                    {t.home.heroCaption}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {t.home.heroTag}
                </span>
              </div>

              {/* Verified Catalog Stats Bar */}
              {totalSchemes > 0 && (
                <div
                  aria-label={t.home.catalogStatsLabel}
                  className="mt-gutter-sm pt-gutter-sm border-t border-light-surface-container grid grid-cols-3 gap-gutter-sm text-center"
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
            </div>
          </HeroEntrance>
        </div>
      </section>

      {/* Citizen Scenes Illustrated Strip */}
      <section className="py-section-sm bg-light-surface-container-low border-t border-light-outline-variant">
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
                  className="h-full bg-pure-white rounded-lg border border-light-outline-variant p-gutter-md flex flex-col items-center text-center gap-gutter-sm hover:border-brand-green shadow-sm transition-colors duration-state-change"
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

      {/* Category Discovery Section */}
      <section
        id="categories"
        className="py-section-sm md:py-section-lg bg-pure-white border-y border-light-outline-variant"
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
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
              {t.home.catSubtitle}
            </p>
          </FadeIn>

          {categories.length > 0 ? (
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
              {categories.map((category) => (
                <StaggerItem key={category.id}>
                  <Link
                    href={"/schemes?category=" + encodeURIComponent(category.id)}
                    className="h-full bg-light-surface-container-low rounded-md border border-light-outline-variant p-gutter-md flex items-center gap-gutter-md hover:border-brand-green hover:bg-pure-white transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
                  >
                    <CategoryIcon category={category.id} />
                    <h3 className="font-title text-title-md text-forest-green">
                      {t.categories[category.id] || category.name}
                    </h3>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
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

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="py-section-sm md:py-section-lg bg-light-surface"
      >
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

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <StaggerItem>
              <article className="h-full bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="w-11 h-11 rounded-md bg-green-container text-on-green-container flex items-center justify-center">
                    <ClipboardList className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-mono-sm text-brand-green px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low">
                    STEP 01
                  </span>
                </header>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-forest-green">
                    {t.home.step1Title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {t.home.step1Body}
                  </p>
                </div>
              </article>
            </StaggerItem>

            <StaggerItem>
              <article className="h-full bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="w-11 h-11 rounded-md bg-saffron-container text-on-saffron-container flex items-center justify-center">
                    <ListChecks className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-mono-sm text-on-saffron-container px-gutter-sm py-gutter-xs rounded-full bg-saffron-container">
                    STEP 02
                  </span>
                </header>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-forest-green">
                    {t.home.step2Title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {t.home.step2Body}
                  </p>
                </div>
              </article>
            </StaggerItem>

            <StaggerItem>
              <article className="h-full bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="w-11 h-11 rounded-md bg-green-container text-on-green-container flex items-center justify-center">
                    <BadgeCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-mono-sm text-brand-green px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low">
                    STEP 03
                  </span>
                </header>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-forest-green">
                    {t.home.step3Title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {t.home.step3Body}
                  </p>
                </div>
              </article>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* Featured Government Schemes Section */}
      <section
        id="featured-schemes"
        className="py-section-sm md:py-section-lg bg-light-surface-container-low border-t border-light-outline-variant"
      >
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
              className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-forest-green hover:text-brand-green transition-colors duration-state-change shrink-0"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </FadeIn>

          {featured.length > 0 ? (
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {featured.map((scheme) => (
                <StaggerItem key={scheme.id} className="h-full">
                  <SchemeCard scheme={scheme} />
                </StaggerItem>
              ))}
            </StaggerGrid>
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

      {/* Final Call-to-Action Section */}
      <section className="py-section-sm md:py-section-lg bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
          <FadeIn>
            <div className="bg-forest-green text-light-on-primary rounded-xl p-gutter-xl md:p-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl shadow-sm">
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
    </>
  );
}
