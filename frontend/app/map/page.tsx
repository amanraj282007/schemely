export const dynamic = "force-dynamic";

import { api, type Category, type Page } from "@/lib/api";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_SCHEMES,
  toSchemeSummary,
} from "@/lib/catalog-fallback";
import { SchemeMapView } from "@/components/scheme-map-view";

export const metadata = {
  title: "Visual Scheme Map",
  description:
    "Explore central and state Indian welfare programmes visually across all 10 categories.",
};

export default async function SchemeMapPage() {
  const [categories, allSchemes] = await Promise.all([
    api<Category[]>("/categories").catch(() => null),
    api<Page>("/schemes?page_size=100&sort=featured").catch(() => null),
  ]);

  return (
    <SchemeMapView
      categories={categories?.length ? categories : FALLBACK_CATEGORIES}
      schemes={
        allSchemes?.items?.length
          ? allSchemes.items
          : FALLBACK_SCHEMES.map(toSchemeSummary)
      }
    />
  );
}
