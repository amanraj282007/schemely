export const dynamic = "force-dynamic";

import { api, type Category, type Page } from "@/lib/api";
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

  const [categories, states, fullCatalog] = await Promise.all([
    api<Category[]>("/categories"),
    api<string[]>("/states"),
    api<Page>("/schemes?page_size=1"),
  ]);

  const validCategory = categories.some((x) => x.id === category)
    ? category
    : "";
  const validState = states.includes(state) ? state : "";

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (validCategory) query.set("category", validCategory);
  if (validState) query.set("state", validState);
  if (level) query.set("level", level);
  query.set("sort", sort);
  query.set("page", String(page));
  query.set("page_size", "12");

  const listing = await api<Page>("/schemes?" + query.toString());

  return (
    <ExplorerView
      categories={categories}
      states={states}
      listing={listing}
      totalCatalog={fullCatalog.total}
      initialParams={{
        q,
        category: validCategory,
        state: validState,
        level,
        sort,
        page,
      }}
    />
  );
}
