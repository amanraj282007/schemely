"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  MapPin,
  Printer,
  Share2,
  ShieldCheck,
} from "lucide-react";
import type { Detail } from "@/lib/api";
import { CategoryIcon } from "@/components/catalog";
import { useI18n } from "@/components/i18n-provider";
import { FadeIn } from "@/components/motion";
import { formatRuleValue, getOperatorPhrase } from "@/lib/format-rule";
import {
  localizeDocumentName,
  localizeScheme,
  localizeState,
} from "@/lib/i18n/schemes-hi";
import { cn } from "@/lib/utils";

export function SchemeDetailView({ scheme }: { scheme: Detail }) {
  const { t, locale } = useI18n();
  const locScheme = localizeScheme(scheme, locale);
  const localizedState = localizeState(scheme.state, locale);
  const locationLabel = localizedState || t.explorer.centralGovt;
  const primarySource = scheme.sources[0];
  const categoryLabel =
    t.categories[scheme.category.id] || scheme.category.name;

  return (
    <div className="py-gutter-xl">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
          <Link href="/" className="hover:text-brand-green transition-colors">
            {t.workspace.exploreHome}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/schemes" className="hover:text-brand-green transition-colors">
            {t.nav.exploreSchemes}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-forest-green font-label truncate max-w-md">
            {locScheme.name}
          </span>
        </nav>

        {/* Breadcrumb Back Link */}
        <Link
          href="/schemes"
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit transition-colors duration-state-change"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.detail.backToExplorer}</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Main Scheme Detail Content */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <FadeIn>
              <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="inline-flex items-center gap-gutter-sm">
                    <CategoryIcon category={scheme.category.id} />
                    <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                      {categoryLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span
                      className={cn(
                        "inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-md",
                        scheme.state
                          ? "bg-saffron-container text-on-saffron-container"
                          : "bg-light-surface-container text-forest-green"
                      )}
                    >
                      {locationLabel}
                    </span>
                  </div>
                </div>

                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                  {locScheme.name}
                </h1>

                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {locScheme.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-surface-container">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {t.detail.implementingBody}
                    </span>
                    <span className="font-title text-title-md text-forest-green">
                      {locScheme.department}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {t.detail.keyBenefits}
                    </span>
                    <span className="font-title text-title-md text-forest-green">
                      {locScheme.benefits}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {t.detail.geographicScope}
                    </span>
                    <span className="font-title text-title-md text-forest-green">
                      {localizedState
                        ? `${localizedState} ${t.detail.stateScopeSuffix}`
                        : t.detail.allIndia}
                    </span>
                  </div>
                </div>
              </section>
            </FadeIn>

            <FadeIn delay={0.05}>
              <section className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-headline-md text-forest-green">
                    {t.detail.criteriaHeading}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {t.detail.criteriaNote}
                  </p>
                </div>

                {scheme.rules.length > 0 ? (
                  <ul className="flex flex-col gap-gutter-md">
                    {scheme.rules.map(({ field, operator, value }, index) => (
                      <li key={index} className="flex items-start gap-gutter-sm">
                        <CheckCircle2
                          className="w-5 h-5 text-brand-green shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="font-body text-body-md text-light-on-surface text-pretty">
                          {t.questionnaire.questions[field] ||
                            field.replaceAll("_", " ")}{" "}
                          {getOperatorPhrase(operator, t.results)}{" "}
                          <strong className="font-label text-forest-green">
                            {field === "state" && typeof value === "string"
                              ? localizeState(value, locale) || value
                              : formatRuleValue(field, value, t.questionnaire.options)}
                          </strong>
                          .
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t.detail.noRules}
                  </p>
                )}
              </section>
            </FadeIn>

            <FadeIn delay={0.1}>
              <section className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
                <h2 className="font-headline text-headline-md text-forest-green">
                  {t.detail.howToApply}
                </h2>
                <div className="flex items-start gap-gutter-md">
                  <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-green-container text-on-green-container shrink-0">
                    01
                  </span>
                  <p className="font-body text-body-md text-light-on-surface text-pretty">
                    {locScheme.application_process}
                  </p>
                </div>
                <div className="flex items-start gap-gutter-md">
                  <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-saffron-container text-on-saffron-container shrink-0">
                    02
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {t.detail.applyStep2}
                  </p>
                </div>
              </section>
            </FadeIn>
          </div>

          {/* Right Sticky Action & Document Sidebar */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter-lg lg:sticky lg:top-24">
            <div className="bg-forest-green text-light-on-primary rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
              <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
                <span className="font-label text-label-md text-saffron uppercase tracking-wider">
                  {t.detail.officialRefs}
                </span>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-brand-green text-pure-white font-label text-label-sm">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.detail.catalogSource}</span>
                </span>
              </div>

              <h2 className="font-title text-title-lg text-pure-white">
                {t.detail.verifyHeading}
              </h2>

              <p className="font-body text-body-sm text-light-inverse-primary text-pretty">
                {t.detail.verifyNote}
              </p>

              <div
                role="note"
                className="rounded-md bg-pure-white/10 border border-saffron/45 px-3 py-2 font-body text-xs text-pure-white"
              >
                Not an official government website. <strong>Never pay anyone to apply</strong> — applications on official <code>.gov.in</code> portals are free.
              </div>

              {scheme.sources.map((source) => (
                <div
                  key={source.url}
                  className="pt-gutter-sm border-t border-pure-white/15 flex flex-col gap-gutter-sm"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-body text-body-sm text-light-inverse-primary">
                      {source.verification_status.replaceAll(";", " ·")}
                    </span>
                    <span className="font-mono text-mono-sm text-light-inverse-primary/80">
                      {t.detail.lastVerified}:{" "}
                      {source.last_verified || t.detail.pendingVerification}
                    </span>
                  </div>

                  {source.application_url && (
                    <a
                      href={source.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-saffron text-light-on-tertiary font-label text-label-lg hover:bg-saffron-container transition-colors duration-state-change"
                    >
                      <span>{t.detail.openPortal}</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}

                  {(!source.application_url ||
                    source.application_url !== source.url) && (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md font-label text-label-lg transition-colors duration-state-change",
                        source.application_url
                          ? "bg-pure-white/10 text-pure-white border border-pure-white/25 hover:bg-pure-white/20"
                          : "bg-saffron text-light-on-tertiary hover:bg-saffron-container"
                      )}
                    >
                      <span>{t.detail.visitReference}</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}

              {!primarySource && (
                <p className="font-body text-body-sm text-light-inverse-primary">
                  {t.detail.pendingVerification}
                </p>
              )}

              <Link
                href="/profile"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-pure-white text-forest-green font-label text-label-md hover:bg-light-surface transition-colors duration-state-change"
              >
                <span>{t.detail.checkMyProfile}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href={`/offices?scheme=${encodeURIComponent(scheme.id)}`}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-pure-white/10 border border-pure-white/25 text-pure-white font-label text-label-sm hover:bg-pure-white/20 transition-colors duration-state-change no-print"
              >
                <MapPin className="w-4 h-4 text-saffron shrink-0" aria-hidden="true" />
                <span>
                  {locale === "hi" ? "नज़दीकी सरकारी कार्यालय खोजें" : "Find Nearest Govt Office"}
                </span>
              </Link>

              <div className="pt-2 border-t border-pure-white/15 grid grid-cols-2 gap-2 no-print">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${locScheme.name} — ${locScheme.benefits}\nhttps://schemely-six.vercel.app/schemes/${scheme.id}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-pure-white/10 hover:bg-pure-white/20 text-pure-white font-label text-label-sm whitespace-nowrap transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Share</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-pure-white/10 hover:bg-pure-white/20 text-pure-white font-label text-label-sm whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Save / Print PDF</span>
                </button>
              </div>

              <a
                href={`https://github.com/amanraj282007/schemely/issues/new?title=${encodeURIComponent(`Scheme correction: ${scheme.id}`)}&body=${encodeURIComponent(`Scheme URL: https://schemely-six.vercel.app/schemes/${scheme.id}\nWhat needs correction:`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center font-body text-xs text-light-inverse-primary/85 hover:text-saffron underline underline-offset-2 no-print"
              >
                Report wrong info or broken link
              </a>
            </div>

            <div className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-lg text-forest-green">
                  {t.detail.documentsHeading}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.detail.documentsNote}
                </p>
              </div>
              {scheme.documents.length > 0 ? (
                <ul className="flex flex-col gap-gutter-sm">
                  {scheme.documents.map((doc) => (
                    <li
                      key={doc.name}
                      className="flex items-start gap-gutter-sm font-body text-body-md text-light-on-surface"
                    >
                      <FileText
                        className="w-4 h-4 text-brand-green shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{localizeDocumentName(doc.name, locale)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.detail.documentsNote}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
