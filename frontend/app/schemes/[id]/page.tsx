import { notFound } from "next/navigation";
import { api, ApiError, type Detail } from "@/lib/api";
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
    throw error;
  }

  return <SchemeDetailView scheme={scheme} />;
}
