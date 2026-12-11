export const dynamic = "force-dynamic";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  Clock,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import { api, type Category, type Page } from "@/lib/api";
import { CategoryIcon, SchemeCard } from "@/components/catalog";
import { EmptyState } from "@/components/states";

export default async function Home() {
  const [featured, categories, all] = await Promise.all([
    api<Page>("/schemes?featured=true&page_size=3").catch(() => null),
    api<Category[]>("/categories").catch(() => null),
    api<Page>("/schemes?page_size=1").catch(() => null),
  ]);

  return (
    <>
      {/* Hero Section */}
      <section className="py-section-sm md:py-section-lg bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Hero Copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-pure-white border border-light-outline-variant shadow-sm">
              <span className="inline-flex items-center gap-gutter-xs" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-saffron" />
                <span className="w-2 h-2 rounded-full bg-brand-green" />
              </span>
              <span className="font-label text-label-md text-forest-green">
                Indian Citizen Scheme Discovery
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-forest-green text-balance">
              Government benefits are closer than you think.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Discover central and state welfare schemes tailored to your household, occupation, and life stage. Answer five simple questions to see programmes you may qualify for—clearly explained, without the guesswork.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md w-full sm:w-auto">
              <Link
                href="/profile"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 shadow-sm"
              >
                <span>Find Schemes For Me</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href="/schemes"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-pure-white text-forest-green border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low hover:border-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
              >
                <span>Explore All Schemes</span>
              </Link>
            </div>

            {/* Trust & Privacy Line */}
            <div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-xs text-light-on-surface-variant">
              <div className="inline-flex items-center gap-gutter-xs">
                <ShieldCheck
                  className="w-4 h-4 text-brand-green shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm">
                  No Aadhaar or login required
                </span>
              </div>
              <div className="inline-flex items-center gap-gutter-xs">
                <Clock
                  className="w-4 h-4 text-brand-green shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm">
                  5-step eligibility check
                </span>
              </div>
              {all && (
                <div className="inline-flex items-center gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-forest-green bg-green-container px-gutter-sm py-0.5 rounded-full tabular-nums">
                    {all.total} schemes in catalog
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Hero Illustration */}
          <div className="lg:col-span-6">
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
                    Built for farmers, students, women &amp; senior citizens
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Central &amp; State
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Discovery Section */}
      <section
        id="categories"
        className="py-section-sm md:py-section-lg bg-pure-white border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                Category Discovery
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                Browse schemes by life need
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
              Select a focus area to explore welfare programmes across central ministries and state departments.
            </p>
          </div>

          {categories && categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={"/schemes?category=" + encodeURIComponent(category.id)}
                  className="bg-light-surface-container-low rounded-md border border-light-outline-variant p-gutter-md flex items-center gap-gutter-md hover:border-brand-green hover:bg-pure-white transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
                >
                  <CategoryIcon category={category.id} />
                  <h3 className="font-title text-title-md text-forest-green">
                    {category.name}
                  </h3>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Categories are temporarily unavailable"
              description="The scheme catalog service could not be reached. Please try browsing all schemes."
              actionLabel="Explore all schemes"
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
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
              Simple Process
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
              How Schemely works
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Go from uncertainty to an organized, personalized list of government programmes in three transparent steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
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
                  Answer five questions
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Share basic details such as your state, age group, occupation, and household context—without entering sensitive ID numbers.
                </p>
              </div>
            </article>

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
                  See tailored recommendations
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Review central and state schemes matched to your profile, with plain-language explanations of every rule you pass, fail, or need to confirm.
                </p>
              </div>
            </article>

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
                  Verify and apply officially
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Check the required document checklist and follow verified guidance to submit your application on official government portals.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Featured Government Schemes Section */}
      <section
        id="featured-schemes"
        className="py-section-sm md:py-section-lg bg-light-surface-container-low border-t border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                Featured Programmes
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                Featured schemes
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Get to know programmes from the demo catalog.
              </p>
            </div>
            <Link
              href="/schemes?sort=featured"
              className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-forest-green hover:text-brand-green transition-colors duration-state-change shrink-0"
            >
              <span>View all schemes</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {featured?.items.length ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {featured.items.map((scheme) => (
                <SchemeCard key={scheme.id} scheme={scheme} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Featured schemes are unavailable"
              description="Try opening the Scheme Explorer to browse the catalog."
              actionLabel="Open scheme explorer"
              actionHref="/schemes"
            />
          )}
        </div>
      </section>

      {/* Final Call-to-Action Section */}
      <section className="py-section-sm md:py-section-lg bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
          <div className="bg-forest-green text-light-on-primary rounded-xl p-gutter-xl md:p-section-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl shadow-sm">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-md text-saffron uppercase tracking-wider">
                Personalized Eligibility Check
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-pure-white text-balance">
                Find schemes tailored to your family in five quick steps.
              </h2>
              <p className="font-body text-body-md text-light-inverse-primary text-pretty">
                Start the guided questionnaire to see relevant central and state welfare programmes, or browse the complete demo catalog at your own pace.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md shrink-0">
              <Link
                href="/profile"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-saffron text-light-on-tertiary font-label text-label-lg hover:bg-saffron-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pure-white"
              >
                <span>Find Schemes For Me</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/schemes"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-pure-white text-forest-green font-label text-label-lg hover:bg-light-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pure-white"
              >
                <span>Explore All Schemes</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
