import { MobileNavigation } from "@/components/layout/mobile-navigation";
import type { SiteContent } from "@/src/lib/content/schema";
import { getNavigation } from "@/src/lib/content/sections";

export function SiteHeaderContent({ content }: { content: SiteContent }) {
  return (
    <header
      id="top"
      className="site-header border-line site-container relative mx-auto flex items-center justify-between border-b py-4 md:py-5"
    >
      <MobileNavigation
        brandName={content.profile.name}
        logo={content.profile.logo}
        logoDisplay={content.theme?.layout.logoDisplay ?? "both"}
        menuLabel={content.labels.menu}
        navigation={getNavigation(content)}
      />
    </header>
  );
}
