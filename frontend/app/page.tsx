export const dynamic = "force-dynamic";

import { api, type Category, type Page } from "@/lib/api";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_SCHEMES,
  toSchemeSummary,
} from "@/lib/catalog-fallback";
import { HomeView } from "@/components/home-view";

export default async function Home() {
  const [featured, categories, all] = await Promise.all([
    api<Page>("/schemes?featured=true&page_size=3").catch(() => null),
    api<Category[]>("/categories").catch(() => null),
    api<Page>("/schemes?page_size=100&sort=featured").catch(() => null),
  ]);

  const fallbackSummary = FALLBACK_SCHEMES.map(toSchemeSummary);
  const allItems = all?.items?.length ? all.items : fallbackSummary;
  const featuredItems = featured?.items?.length
    ? featured.items
    : fallbackSummary.filter((s) => s.featured).slice(0, 3);
  const resolvedCategories = categories?.length ? categories : FALLBACK_CATEGORIES;

  return (
    <HomeView
      featured={featuredItems}
      allSchemes={allItems}
      categories={resolvedCategories}
      totalSchemes={all?.total || allItems.length}
    />
  );
}
