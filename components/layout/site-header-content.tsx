import { MobileNavigation } from "@/components/layout/mobile-navigation";
import type { SiteContent } from "@/src/lib/content/schema";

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
        navigation={content.navigation}
      />
    </header>
  );
}
