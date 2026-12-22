export const dynamic = "force-dynamic";

import { api, type Detail, type Page } from "@/lib/api";
import {
  FALLBACK_SCHEMES,
  getFallbackDetail,
  toSchemeSummary,
} from "@/lib/catalog-fallback";
import { OfficesPageView } from "@/components/offices-page-view";

export const metadata = {
  title: "Nearby Govt Offices",
  description:
    "Turn on live location to locate nearby CSC / Jan Seva Kendra, Tehsil, Collectorate, Panchayat, Post Office & Bank centres along with required documents.",
};

export default async function NearbyOfficesPage({
  searchParams,
}: {
  searchParams: Promise<{ scheme?: string }>;
}) {
  const { scheme: schemeId } = await searchParams;
  const cleanId = (schemeId || "").trim();

  const [catalogPage, initialDetail] = await Promise.all([
    api<Page>("/schemes?page_size=100&sort=featured").catch(() => null),
    cleanId
      ? api<Detail>(`/schemes/${encodeURIComponent(cleanId)}`).catch(() => getFallbackDetail(cleanId))
      : Promise.resolve(null),
  ]);

  const schemes = catalogPage?.items?.length
    ? catalogPage.items
    : FALLBACK_SCHEMES.map(toSchemeSummary);

  return (
    <OfficesPageView
      schemes={schemes}
      initialDetail={initialDetail || null}
    />
  );
}
