import { getPublishedSiteContent } from "@/src/lib/content/load";
import { SiteHeaderContent } from "./site-header-content";

export async function SiteHeader() {
  return <SiteHeaderContent content={await getPublishedSiteContent()} />;
}
