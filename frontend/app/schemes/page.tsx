export const dynamic = "force-dynamic";

import { api, type Category, type Page } from "@/lib/api";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_SCHEMES,
  FALLBACK_STATES,
  getFallbackListing,
} from "@/lib/catalog-fallback";
import { ExplorerView } from "@/components/explorer-view";

export const metadata = {
  title: "Explore All Schemes",
  description:
    "Search and filter central and state Indian welfare programmes by category, state, level, or voice query.",
};

export default async function Explorer({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const read = (key: string) =>
    typeof params[key] === "string" ? params[key] : "";

  const q = read("q").slice(0, 150);
  const category = read("category").slice(0, 40);
  const state = read("state").slice(0, 80);
  const requestedLevel = read("level");
  const level =
    requestedLevel === "central" || requestedLevel === "state"
      ? requestedLevel
      : "";
  const requestedSort = read("sort");
  const sort = ["name", "name_desc", "featured"].includes(requestedSort)
    ? requestedSort
    : "featured";
  const page = Math.min(
    10000,
    Math.max(1, Number.parseInt(read("page"), 10) || 1)
  );

  const [apiCategories, apiStates, apiCatalog] = await Promise.all([
    api<Category[]>("/categories").catch(() => null),
    api<string[]>("/states").catch(() => null),
    api<Page>("/schemes?page_size=1").catch(() => null),
  ]);

  const categories = apiCategories?.length ? apiCategories : FALLBACK_CATEGORIES;
  const states = apiStates?.length ? apiStates : FALLBACK_STATES;
  const totalCatalog = apiCatalog?.total ?? FALLBACK_SCHEMES.length;

  const validCategory = categories.some((x) => x.id === category)
    ? category
    : "";
  const validState = states.includes(state) ? state : "";

  const includeCentral = read("include_central") !== "false";

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (validCategory) query.set("category", validCategory);
  if (validState) {
    query.set("state", validState);
    if (!includeCentral) query.set("include_central", "false");
  }
  if (level) query.set("level", level);
  query.set("sort", sort);
  query.set("page", String(page));
  query.set("page_size", "12");

  const apiListing = await api<Page>("/schemes?" + query.toString()).catch(
    () => null
  );
  const listing =
    apiListing ??
    getFallbackListing({
      q,
      category: validCategory,
      state: validState,
      include_central: includeCentral,
      level,
      sort,
      page,
      page_size: 12,
    });

  return (
    <ExplorerView
      categories={categories}
      states={states}
      listing={listing}
      totalCatalog={totalCatalog}
      usingFallback={!apiListing}
      initialParams={{
        q,
        category: validCategory,
        state: validState,
        includeCentral,
        level,
        sort,
        page,
      }}
    />
  );
}
