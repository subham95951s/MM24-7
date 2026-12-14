import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { tiers } from "@/lib/tiers";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.siteUrl.replace(/\/$/, "");
  const now = new Date();

  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/start`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    {
      url: `${base}/tools/nextjs-bug-triage`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...tiers.map((t) => ({
      url: `${base}/start?tier=${t.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
