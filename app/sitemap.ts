export const dynamic = "force-dynamic";
import type { MetadataRoute } from "next";
import { getPublishedSiteContent } from "@/src/lib/content/load";
import { getSiteUrl } from "@/src/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const content = await getPublishedSiteContent();
  return [
    {
      url: new URL("/", base).toString(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...content.projects
      .filter((project) => project.visible)
      .map((project) => ({
        url: new URL(`/work/${project.slug}`, base).toString(),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    ...content.pages
      .filter((page) => page.visible)
      .map((page) => ({
        url: new URL(`/pages/${page.slug}`, base).toString(),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
  ];
}
