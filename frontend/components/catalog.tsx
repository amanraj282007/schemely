"use client";

import Link from "next/link";
import {
  Accessibility,
  ArrowUpRight,
  BriefcaseBusiness,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Home,
  Landmark,
  Sprout,
  Store,
  UsersRound,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";
import { type Scheme, type Status } from "@/lib/api";
import { useI18n } from "@/components/i18n-provider";
import { localizeScheme, localizeState } from "@/lib/i18n/schemes-hi";
import { cn } from "@/lib/utils";

const categoryIcons = {
  agriculture: Sprout,
  disability: Accessibility,
  education: GraduationCap,
  employment: BriefcaseBusiness,
  business: Store,
  finance: Wallet,
  health: HeartPulse,
  housing: Home,
  senior: UsersRound,
  women: HeartHandshake,
};

const saffronCategories = new Set([
  "disability",
  "employment",
  "finance",
  "housing",
  "women",
  "education",
  "business",
]);

export function CategoryIcon({
  category,
  size = "md",
}: {
  category: string;
  size?: "md" | "lg";
}) {
  const Icon =
    categoryIcons[category as keyof typeof categoryIcons] || Landmark;
  const isSaffron = saffronCategories.has(category);

  return (
    <span
      className={cn(
        "rounded-md flex items-center justify-center shrink-0",
        size === "lg" ? "w-11 h-11" : "w-10 h-10",
        isSaffron
          ? "bg-saffron-container text-on-saffron-container"
          : "bg-green-container text-on-green-container"
      )}
    >
      <Icon className="w-5 h-5" aria-hidden="true" />
    </span>
  );
}

const statusClasses: Record<Status, string> = {
  likely: "bg-green-container text-on-green-container",
  possible: "bg-saffron-container text-on-saffron-container",
  ineligible: "bg-light-error-container text-light-on-error-container",
};

export function SchemeCard({
  scheme,
  status,
  compareSelected,
  onToggleCompare,
  children,
}: {
  scheme: Scheme;
  status?: Status;
  compareSelected?: boolean;
  onToggleCompare?: () => void;
  children?: React.ReactNode;
}) {
  const { t, locale } = useI18n();
  const locScheme = localizeScheme(scheme, locale);
  const localizedState = localizeState(scheme.state, locale);
  const locationLabel = localizedState || t.explorer.centralGovt;
  const isState = Boolean(scheme.state);

  const statusText =
    status === "likely"
      ? t.results.statusLikely
      : status === "possible"
        ? t.results.statusPossible
        : status === "ineligible"
          ? t.results.statusIneligible
          : "";

  const categoryName =
    t.categories[scheme.category.id] || scheme.category.name;

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className="h-full bg-pure-white/95 backdrop-blur-sm rounded-2xl border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm hover:shadow-lg hover:border-brand-green transition-all duration-state-change"
    >
      <div className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm flex-wrap">
          {status ? (
            <span
              className={cn(
                "inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md",
                statusClasses[status]
              )}
            >
              {statusText}
            </span>
          ) : (
            <CategoryIcon category={scheme.category.id} />
          )}

          <span
            className={cn(
              "inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md",
              isState
                ? "bg-saffron-container text-on-saffron-container"
                : "bg-light-surface-container text-forest-green"
            )}
          >
            {locationLabel}
          </span>
        </header>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
            {categoryName}
          </span>
          <h2 className="font-title text-title-lg text-forest-green">
            <Link
              href={"/schemes/" + scheme.id}
              className="hover:text-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:underline"
            >
              {locScheme.name}
            </Link>
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty line-clamp-3">
            {locScheme.description}
          </p>
          {locScheme.benefits && locScheme.benefits !== locScheme.description && (
            <p className="font-body text-body-sm text-light-on-surface pt-gutter-xs line-clamp-2">
              <strong className="font-label text-forest-green">
                {t.detail.keyBenefits}:
              </strong>{" "}
              {locScheme.benefits}
            </p>
          )}
        </div>

        {children}
      </div>

      <footer className="pt-gutter-sm border-t border-light-surface-container flex items-center justify-between gap-gutter-sm">
        <Link
          href={"/schemes/" + scheme.id}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-forest-green hover:text-brand-green transition-colors duration-state-change"
        >
          <span>{t.explorer.schemeDetails}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>

        <div className="flex items-center gap-2">
          {onToggleCompare && (
            <button
              type="button"
              onClick={onToggleCompare}
              aria-pressed={Boolean(compareSelected)}
              className={cn(
                "px-2.5 py-1 rounded-md border font-label text-label-sm transition-colors cursor-pointer",
                compareSelected
                  ? "bg-forest-green text-pure-white border-forest-green"
                  : "bg-pure-white text-forest-green border-light-outline-variant hover:border-brand-green"
              )}
            >
              {compareSelected ? "Added to compare" : "Compare"}
            </button>
          )}
          {scheme.featured && !status && (
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              {t.explorer.featuredTag}
            </span>
          )}
        </div>
      </footer>
    </motion.article>
  );
}
