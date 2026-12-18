import { notFound } from "next/navigation";
import { api, ApiError, type Detail } from "@/lib/api";
import { getFallbackDetail } from "@/lib/catalog-fallback";
import { SchemeDetailView } from "@/components/scheme-detail-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const scheme = await api<Detail>("/schemes/" + encodeURIComponent(id));
    return {
      title: scheme.name,
      description: scheme.description,
    };
  } catch {
    const fb = getFallbackDetail(id);
    if (fb) {
      return { title: fb.name, description: fb.description };
    }
    return { title: "Scheme Information" };
  }
}

export default async function SchemeDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let scheme: Detail;
  try {
    scheme = await api<Detail>("/schemes/" + encodeURIComponent(id));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    const fb = getFallbackDetail(id);
    if (!fb) notFound();
    scheme = fb;
  }

  return <SchemeDetailView scheme={scheme} />;
}
