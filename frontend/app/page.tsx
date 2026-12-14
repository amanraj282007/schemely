export const dynamic = "force-dynamic";

import { api, type Category, type Page } from "@/lib/api";
import { HomeView } from "@/components/home-view";

export default async function Home() {
  const [featured, categories, all] = await Promise.all([
    api<Page>("/schemes?featured=true&page_size=3").catch(() => null),
    api<Category[]>("/categories").catch(() => null),
    api<Page>("/schemes?page_size=100&sort=featured").catch(() => null),
  ]);

  return (
    <HomeView
      featured={featured?.items ?? []}
      allSchemes={all?.items ?? []}
      categories={categories ?? []}
      totalSchemes={all?.total ?? 0}
    />
  );
}
