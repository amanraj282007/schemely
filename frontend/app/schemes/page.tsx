export const dynamic = "force-dynamic";

import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw, Search } from "lucide-react";
import { api, type Category, type Page } from "@/lib/api";
import { SchemeCard } from "@/components/catalog";
import { EmptyState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Explore All Schemes",
  description:
    "Search and filter central and state Indian welfare programmes by category, state, level, or keyword.",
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
  query.set("page_size", "9");

  const listing = await api<Page>("/schemes?" + query.toString());
  const pages = Math.max(1, Math.ceil(listing.total / listing.page_size));
  const currentPage = Math.min(page, pages);

  const link = (targetPage: number) => {
    const nextParams = new URLSearchParams(query);
    nextParams.set("page", String(targetPage));
    return "/schemes?" + nextParams.toString();
  };

  const hasFilters = Boolean(q || validCategory || validState || level);

  return (
    <>
      {/* Page Intro & Search Toolbar */}
      <section className="bg-pure-white border-b border-light-outline-variant py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                Scheme Catalog
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                Explore government schemes
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                Search and filter across {fullCatalog.total} central and state welfare programmes in the Schemely catalog by category, state, government level, or keyword.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-green-container text-on-green-container font-mono text-mono-sm tabular-nums">
                {fullCatalog.total} SEEDED SCHEMES
              </span>
              <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-saffron-container text-on-saffron-container font-mono text-mono-sm tabular-nums">
                {categories.length} CATEGORIES
              </span>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <form
            action="/schemes"
            className="bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-md items-end"
          >
            <div className="lg:col-span-3 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-search"
                className="font-label text-label-md text-forest-green"
              >
                Search schemes
              </label>
              <div className="flex items-center gap-gutter-sm bg-pure-white rounded-md border border-light-outline-variant px-gutter-md py-gutter-sm focus-within:border-brand-green focus-within:ring-2 focus-within:ring-brand-green/20">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                />
                <input
                  id="explorer-search"
                  name="q"
                  type="search"
                  defaultValue={q}
                  maxLength={150}
                  placeholder="Name, ministry, or keyword"
                  className="w-full bg-transparent border-0 p-0 focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant"
                />
              </div>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-category"
                className="font-label text-label-md text-forest-green"
              >
                Category
              </label>
              <select
                id="explorer-category"
                name="category"
                defaultValue={validCategory}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">All categories ({categories.length})</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-state"
                className="font-label text-label-md text-forest-green"
              >
                State or union territory
              </label>
              <select
                id="explorer-state"
                name="state"
                defaultValue={validState}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">All locations (Central &amp; State)</option>
                {states.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-level"
                className="font-label text-label-md text-forest-green"
              >
                Government level
              </label>
              <select
                id="explorer-level"
                name="level"
                defaultValue={level}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="">All levels</option>
                <option value="central">Central</option>
                <option value="state">State</option>
              </select>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <label
                htmlFor="explorer-sort"
                className="font-label text-label-md text-forest-green"
              >
                Sort by
              </label>
              <select
                id="explorer-sort"
                name="sort"
                defaultValue={sort}
                className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              >
                <option value="featured">Featured first</option>
                <option value="name">Name A–Z</option>
                <option value="name_desc">Name Z–A</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-12 flex flex-wrap items-center justify-end gap-gutter-sm">
              {hasFilters && (
                <Button asChild variant="secondary">
                  <Link href="/schemes">Clear filters</Link>
                </Button>
              )}
              <Button type="submit">Apply filters</Button>
            </div>
          </form>
        </div>
      </section>

      {/* Catalog Results */}
      <section className="py-section-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
          {/* Summary Row */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Showing{" "}
              <span className="font-title text-forest-green">
                {listing.items.length}
              </span>{" "}
              of{" "}
              <span className="font-title text-forest-green">
                {listing.total} {listing.total === 1 ? "scheme" : "schemes"}
              </span>{" "}
              found · Page {currentPage} of {pages}
            </p>
            <Link
              href="/schemes"
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green transition-colors duration-state-change"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset filters</span>
            </Link>
          </div>

          {listing.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {listing.items.map((scheme) => (
                <SchemeCard key={scheme.id} scheme={scheme} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No schemes match these filters"
              description="Try clearing one of your active filters, returning to page 1, or searching with a broader keyword."
              actionLabel="Reset all filters"
              actionHref="/schemes"
            />
          )}

          {/* Pagination */}
          {pages > 1 && (
            <nav
              aria-label="Catalog pagination"
              className="pt-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant"
            >
              {page > 1 ? (
                <Link
                  href={link(page > pages ? 1 : page - 1)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green font-label text-label-md transition-colors duration-state-change"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous page</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface-variant font-label text-label-md opacity-70">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous page</span>
                </span>
              )}

              <div className="flex items-center gap-gutter-sm">
                {Array.from({ length: pages }, (_, i) => i + 1).map(
                  (pageNumber) => (
                    <Link
                      key={pageNumber}
                      href={link(pageNumber)}
                      aria-current={pageNumber === page ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center justify-center w-9 h-9 rounded-md font-mono text-mono-sm tabular-nums transition-colors duration-state-change",
                        pageNumber === page
                          ? "bg-forest-green text-pure-white"
                          : "bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green"
                      )}
                    >
                      {pageNumber}
                    </Link>
                  )
                )}
              </div>

              {page < pages ? (
                <Link
                  href={link(page + 1)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-pure-white border border-light-outline-variant text-forest-green hover:border-brand-green font-label text-label-md transition-colors duration-state-change"
                >
                  <span>Next page</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface-variant font-label text-label-md opacity-70">
                  <span>Next page</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
