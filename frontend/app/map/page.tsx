export const dynamic = "force-dynamic";

import { api, type Category, type Page, type Stats } from "@/lib/api";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_SCHEMES,
  FALLBACK_STATS,
  toSchemeSummary,
} from "@/lib/catalog-fallback";
import { SchemeMapView } from "@/components/scheme-map-view";

export const metadata = {
  title: "Visual Scheme Map",
  description:
    "Explore central and state Indian welfare programmes visually across all 10 categories.",
};

export default async function SchemeMapPage() {
  const [categories, allSchemes, stats] = await Promise.all([
    api<Category[]>("/categories").catch(() => null),
    api<Page>("/schemes?page_size=100&sort=featured").catch(() => null),
    api<Stats>("/stats").catch(() => null),
  ]);

  const resolvedStats = stats || FALLBACK_STATS;
  const categoryCounts = Object.fromEntries(
    resolvedStats.categories.map((c) => [c.id, c.count])
  );

  return (
    <SchemeMapView
      categories={categories?.length ? categories : FALLBACK_CATEGORIES}
      schemes={
        allSchemes?.items?.length
          ? allSchemes.items
          : FALLBACK_SCHEMES.map(toSchemeSummary)
      }
      totalSchemes={resolvedStats.total}
      categoryCounts={categoryCounts}
    />
  );
}
