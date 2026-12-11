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
import { type Scheme, type Status, statuses } from "@/lib/api";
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

const statusStyles: Record<Status, { badge: string; shortLabel: string }> = {
  likely: {
    badge: "bg-green-container text-on-green-container",
    shortLabel: statuses.likely,
  },
  possible: {
    badge: "bg-saffron-container text-on-saffron-container",
    shortLabel: statuses.possible,
  },
  ineligible: {
    badge: "bg-light-error-container text-light-on-error-container",
    shortLabel: statuses.ineligible,
  },
};

export function SchemeCard({
  scheme,
  status,
  children,
}: {
  scheme: Scheme;
  status?: Status;
  children?: React.ReactNode;
}) {
  const locationLabel = scheme.state || "Central Government";
  const isState = Boolean(scheme.state);

  return (
    <article className="h-full bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm hover:border-brand-green transition-colors duration-state-change">
      <div className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm flex-wrap">
          {status ? (
            <span
              className={cn(
                "inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md",
                statusStyles[status].badge
              )}
            >
              {statusStyles[status].shortLabel}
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
            {scheme.category.name}
          </span>
          <h2 className="font-title text-title-lg text-forest-green">
            <Link
              href={"/schemes/" + scheme.id}
              className="hover:text-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:underline"
            >
              {scheme.name}
            </Link>
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {scheme.description}
          </p>
          {scheme.benefits && scheme.benefits !== scheme.description && (
            <p className="font-body text-body-sm text-light-on-surface pt-gutter-xs">
              <strong className="font-label text-forest-green">Benefits:</strong>{" "}
              {scheme.benefits}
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
          <span>Scheme details</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>

        {scheme.featured && !status && (
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            Featured
          </span>
        )}
      </footer>
    </article>
  );
}
