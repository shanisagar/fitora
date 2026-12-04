import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const s = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["", "/classes", "/coaches", "/pricing", "/plan", "/privacy", "/terms"].map((p) => ({ url: s + p, changeFrequency: "daily" as const }));
}
