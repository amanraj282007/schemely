import type { MetadataRoute } from "next";
import { FALLBACK_CATEGORIES, FALLBACK_SCHEMES } from "@/lib/catalog-fallback";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://schemely-six.vercel.app"
).replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/schemes",
    "/profile",
    "/assistant",
    "/map",
    "/about",
    "/privacy",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : 0.8,
  }));

  const categoryRoutes = FALLBACK_CATEGORIES.map((cat) => ({
    url: `${SITE_URL}/schemes?category=${encodeURIComponent(cat.id)}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const schemeRoutes = FALLBACK_SCHEMES.map((s) => ({
    url: `${SITE_URL}/schemes/${encodeURIComponent(s.id)}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes, ...schemeRoutes];
}
