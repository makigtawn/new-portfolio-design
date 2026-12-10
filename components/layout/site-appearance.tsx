import type { ReactNode } from "react";
import { normalizeTheme, type Theme } from "@/src/lib/theme/schema";
import { themeToCssVariables } from "@/src/lib/theme/tokens";
import { SmoothScroll } from "./smooth-scroll";
import { ReadingProgress } from "./reading-progress";

export function SiteAppearance({
  theme,
  mode,
  children,
}: {
  theme?: Theme;
  mode?: Theme["mode"];
  children: ReactNode;
}) {
  const settings = normalizeTheme(theme);
  return (
    <div
      className="site-appearance theme-scope"
      data-motion={settings.motion.level}
      data-reveal={settings.motion.revealOnScroll}
      data-hero-align={settings.layout.heroAlignment}
      data-hero-image={settings.layout.heroImagePosition}
      data-header-position={settings.layout.headerPosition}
      data-footer-align={settings.layout.footerAlignment}
      data-image-hover={settings.imageStyle.hoverEffect}
    >
      <style>{themeToCssVariables(settings, mode, ".site-appearance")}</style>
      <SmoothScroll
        enabled={
          settings.motion.smoothScroll && settings.motion.level !== "none"
        }
      />
      {settings.motion.level !== "none" ? <ReadingProgress /> : null}
      {children}
    </div>
  );
}
