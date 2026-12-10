import { getPublishedSiteContent } from "@/src/lib/content/load";
import { PortfolioHome } from "@/components/home/portfolio-home";

export default async function HomePage() {
  return <PortfolioHome content={await getPublishedSiteContent()} />;
}
