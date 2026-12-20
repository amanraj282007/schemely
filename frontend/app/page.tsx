export const dynamic = "force-dynamic";

import { api, type Category, type Page, type Stats } from "@/lib/api";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_SCHEMES,
  FALLBACK_STATS,
  toSchemeSummary,
} from "@/lib/catalog-fallback";
import { HomeView } from "@/components/home-view";

export default async function Home() {
  const [featured, categories, all, stats] = await Promise.all([
    api<Page>("/schemes?featured=true&page_size=6").catch(() => null),
    api<Category[]>("/categories").catch(() => null),
    api<Page>("/schemes?page_size=40&sort=featured").catch(() => null),
    api<Stats>("/stats").catch(() => null),
  ]);

  const fallbackSummary = FALLBACK_SCHEMES.map(toSchemeSummary);
  const allItems = all?.items?.length ? all.items : fallbackSummary;
  const featuredItems = featured?.items?.length
    ? featured.items
    : fallbackSummary.filter((s) => s.featured).slice(0, 6);
  const resolvedCategories = categories?.length ? categories : FALLBACK_CATEGORIES;
  const resolvedStats = stats ?? (!all?.items?.length ? FALLBACK_STATS : null);
  const categoryCounts = resolvedStats
    ? Object.fromEntries(resolvedStats.categories.map((c) => [c.id, c.count]))
    : undefined;

  return (
    <HomeView
      featured={featuredItems}
      allSchemes={allItems}
      categories={resolvedCategories}
      totalSchemes={stats?.total ?? all?.total ?? FALLBACK_STATS.total}
      categoryCounts={categoryCounts}
    />
  );
}
