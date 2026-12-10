import { FONT_STACKS } from "./settings";
import { COLOR_KEYS } from "./colors";
import { normalizeTheme, type Theme } from "./schema";

export function themeToCssVariables(
  input?: Theme,
  mode?: Theme["mode"],
  selector = ":root",
): string {
  const theme = normalizeTheme(input);
  const selectedMode = mode ?? theme.mode;
  const radius = { none: 0, sm: 4, md: 6, lg: 16, pill: 32 };
  const density = { compact: 0.8, comfortable: 1, spacious: 1.2 }[
    theme.spacing.density
  ];
  const declarations: Record<string, string | number> = {
    "heading-font": FONT_STACKS[theme.typography.headingFont],
    "body-font": FONT_STACKS[theme.typography.bodyFont],
    "body-size": theme.typography.baseSize + "px",
    "hero-size": theme.typography.heroSize + "px",
    "heading-size": theme.typography.headingSize + "px",
    "subheading-size":
      theme.typography.baseSize * theme.typography.scale ** 2 + "px",
    "heading-weight": theme.typography.headingWeight,
    "body-weight": theme.typography.bodyWeight,
    "line-height": theme.typography.lineHeight,
    "heading-line-height": theme.typography.headingLineHeight,
    "letter-spacing": theme.typography.letterSpacing + "em",
    "content-width": theme.layout.contentWidth + "px",
    "section-space": theme.layout.sectionSpace * density + "px",
    gutter: theme.layout.gutter + "px",
    "header-height": theme.layout.headerHeight + "px",
    "nav-gap": theme.layout.navGap + "px",
    "card-padding": theme.layout.cardPadding * density + "px",
    radius: radius[theme.shape.radius] + "px",
    "button-radius": theme.components.buttonRadius + "px",
    "button-size": theme.components.buttonSize + "px",
    "button-weight": theme.components.buttonWeight,
    "border-width":
      theme.shape.borderStyle === "none"
        ? "0px"
        : theme.shape.borderStyle === "hairline"
          ? "1px"
          : "2px",
    shadow: {
      none: "none",
      soft: "0 4px 14px color-mix(in srgb, var(--theme-foreground) 10%, transparent)",
      strong:
        "0 8px 28px color-mix(in srgb, var(--theme-foreground) 20%, transparent)",
    }[theme.components.shadow],
    "project-columns": theme.layout.projectColumns,
    "logo-width": theme.layout.logoWidth + "px",
    "hero-image-radius":
      theme.imageStyle.heroShape === "circle"
        ? "50%"
        : theme.imageStyle.heroShape === "square"
          ? "0px"
          : radius[theme.imageStyle.corners] + "px",
    "hero-image-size": theme.imageStyle.heroSize + "px",
    "image-radius": radius[theme.imageStyle.corners] + "px",
    "image-ratio": {
      natural: "auto",
      square: "1",
      portrait: "3 / 4",
      landscape: "4 / 3",
    }[theme.imageStyle.aspectRatio],
    "motion-duration": theme.motion.level === "expressive" ? "850ms" : "450ms",
  };
  const design = Object.entries(declarations)
    .map(([key, value]) => `--design-${key}: ${value};`)
    .join(" ");

  const rule = (palette: "light" | "dark") =>
    `${selector} { color-scheme: ${palette}; ${design} ${COLOR_KEYS.map((key) => `--theme-${key}: ${theme.colors[palette][key]};`).join(" ")} }`;
  if (selectedMode === "dark") return rule("dark");
  return (
    rule("light") +
    (selectedMode === "system"
      ? ` @media (prefers-color-scheme: dark) { ${rule("dark")} }`
      : "")
  );
}
