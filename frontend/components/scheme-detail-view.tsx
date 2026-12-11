"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
} from "lucide-react";
import type { Detail } from "@/lib/api";
import { CategoryIcon } from "@/components/catalog";
import { useI18n } from "@/components/i18n-provider";
import { FadeIn } from "@/components/motion";
import { cn } from "@/lib/utils";

const comparisons: Record<string, string> = {
  eq: "must be",
  lte: "must be at most",
  gte: "must be at least",
  in: "must be one of",
};

function formatRuleValue(
  field: string,
  value: string | number | boolean | string[],
  optionsMap: Record<string, string>
) {
  if (Array.isArray(value)) {
    return value
      .map((item) => optionsMap[item] || item.replaceAll("_", " "))
      .join(", ");
  }
  if (typeof value === "boolean") {
    return value ? optionsMap.yes || "Yes" : optionsMap.no || "No";
  }
  if (field === "income" && typeof value === "number") {
    return `INR ${value.toLocaleString("en-IN")}`;
  }
  if (field === "landholding" && typeof value === "number") {
    return `${value} hectares`;
  }
  if (field === "age" && typeof value === "number") {
    return `${value} years`;
  }
  const strVal = String(value);
  return optionsMap[strVal] || strVal.replaceAll("_", " ");
}

export function SchemeDetailView({ scheme }: { scheme: Detail }) {
  const { t } = useI18n();
  const locationLabel = scheme.state || t.explorer.centralGovt;
  const primarySource = scheme.sources[0];
  const categoryLabel =
    t.categories[scheme.category.id] || scheme.category.name;

  return (
    <div className="py-gutter-xl">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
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
                    {scheme.demo && (
                      <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                        {t.detail.demoRecord}
                      </span>
                    )}
                  </div>
                </div>

                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                  {scheme.name}
                </h1>

                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {scheme.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-surface-container">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {t.detail.implementingBody}
                    </span>
                    <span className="font-title text-title-md text-forest-green">
                      {scheme.department}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {t.detail.keyBenefits}
                    </span>
                    <span className="font-title text-title-md text-forest-green">
                      {scheme.benefits}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {t.detail.geographicScope}
                    </span>
                    <span className="font-title text-title-md text-forest-green">
                      {scheme.state
                        ? `${scheme.state} ${t.detail.stateScopeSuffix}`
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
                          {comparisons[operator] || operator}{" "}
                          <strong className="font-label text-forest-green">
                            {formatRuleValue(field, value, t.questionnaire.options)}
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
                    {scheme.application_process}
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
                      <span>{doc.name}</span>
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
