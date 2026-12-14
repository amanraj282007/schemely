export const dynamic = "force-dynamic";

import { api, type Category, type Page } from "@/lib/api";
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
      categories={categories ?? []}
      schemes={allSchemes?.items ?? []}
    />
  );
}
