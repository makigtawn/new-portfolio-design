import type { Metadata } from "next";
import { NotFoundContent } from "@/components/layout/not-found-content";
import { getPublishedSiteContent } from "@/src/lib/content/load";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  return {
    title: content.systemPages.notFoundEyebrow,
    robots: { index: false, follow: false },
  };
}

export default async function NotFoundPage() {
  const content = await getPublishedSiteContent();
  return <NotFoundContent copy={content.systemPages} />;
}
