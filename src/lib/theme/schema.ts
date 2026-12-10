import { z } from "zod";
import { fontSchema, layoutSchema, componentSchema } from "./settings";

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, "Use a six-digit hex color.");
const hex = hexColorSchema;
const colorSet = z
  .object({
    background: hex,
    surface: hex,
    foreground: hex,
    muted: hex,
    border: hex,
    controlBorder: hex.optional(),
    accent: hex,
    accentForeground: hex,
    success: hex,
    warning: hex,
    danger: hex,
    link: hex.optional(),
    focus: hex.optional(),
    secondary: hex.optional(),
    secondaryForeground: hex.optional(),
    buttonHover: hex.optional(),
    buttonHoverForeground: hex.optional(),
    headerBackground: hex.optional(),
    headerForeground: hex.optional(),
    heroBackground: hex.optional(),
    footerBackground: hex.optional(),
    footerForeground: hex.optional(),
  })
  .transform((colors) => ({
    ...colors,
    controlBorder: colors.controlBorder ?? colors.muted,
    link: colors.link ?? colors.accent,
    focus: colors.focus ?? colors.accent,
    secondary: colors.secondary ?? colors.background,
    secondaryForeground: colors.secondaryForeground ?? colors.foreground,
    buttonHover: colors.buttonHover ?? colors.foreground,
    buttonHoverForeground: colors.buttonHoverForeground ?? colors.background,
    headerBackground: colors.headerBackground ?? colors.background,
    headerForeground: colors.headerForeground ?? colors.foreground,
    heroBackground: colors.heroBackground ?? colors.background,
    footerBackground: colors.footerBackground ?? colors.foreground,
    footerForeground: colors.footerForeground ?? colors.background,
  }));

export const themeSchema = z.object({
  presetId: z.string().min(1),
  mode: z.enum(["light", "dark", "system"]),
  colors: z.object({ light: colorSet, dark: colorSet }),
  typography: z.object({
    headingFont: fontSchema,
    bodyFont: fontSchema,
    baseSize: z.number().min(14).max(20),
    scale: z.number().min(1.125).max(1.333),
    headingWeight: z.number().int().min(400).max(800),
    bodyWeight: z.number().int().min(400).max(700),
    letterSpacing: z.number().min(-0.1).max(0.2),
    lineHeight: z.number().min(1.4).max(2).default(1.65),
    headingLineHeight: z.number().min(1).max(1.5).default(1.1),
    heroSize: z.number().min(40).max(100).default(84),
    headingSize: z.number().min(28).max(76).default(72),
  }),
  layout: layoutSchema.default(() => layoutSchema.parse({})),
  components: componentSchema.default(() => componentSchema.parse({})),
  shape: z.object({
    radius: z.enum(["none", "sm", "md", "lg", "pill"]),
    borderStyle: z.enum(["none", "hairline", "solid"]),
  }),
  spacing: z.object({
    density: z.enum(["compact", "comfortable", "spacious"]),
  }),
  motion: z.object({
    level: z.enum(["none", "subtle", "expressive"]),
    smoothScroll: z.boolean(),
    revealOnScroll: z.boolean(),
  }),
  imageStyle: z.object({
    aspectRatio: z.enum(["natural", "square", "portrait", "landscape"]),
    corners: z.enum(["none", "sm", "md", "lg"]),
    hoverEffect: z.enum(["none", "lift", "zoom"]),
    heroShape: z.enum(["circle", "rounded", "square"]).default("circle"),
    heroSize: z.number().min(80).max(320).default(240),
  }),
});

export type Theme = z.infer<typeof themeSchema>;

/** Missing themes preserve the original explicit light appearance. */
export function normalizeTheme(theme?: Theme): Theme {
  return themeSchema.parse(theme ?? { ...THEME_PRESETS[0], mode: "light" });
}

const warm = {
  background: "#F6F3EE",
  surface: "#FFFCF7",
  foreground: "#1B1A17",
  muted: "#635F58",
  border: "#DCD7CE",
  controlBorder: "#857F75",
  accent: "#A54832",
  accentForeground: "#FFF8F2",
  success: "#3D6B4B",
  warning: "#855719",
  danger: "#9B352D",
};
const warmDark = {
  background: "#1B1A17",
  surface: "#27231F",
  foreground: "#FFF8F2",
  muted: "#B9AEA2",
  border: "#514940",
  controlBorder: "#B9AEA2",
  accent: "#E38B6C",
  accentForeground: "#25150F",
  success: "#9CC49E",
  warning: "#E6BD73",
  danger: "#F19B91",
};

export const THEME_PRESETS: ReadonlyArray<Theme> = [
  makePreset("warm-paper", warm, warmDark, "DM Sans", "DM Sans"),
  makePreset(
    "sage-charcoal",
    { ...warm, accent: "#54705A", accentForeground: "#F7FBF5" },
    { ...warmDark, accent: "#A7C59F", accentForeground: "#152016" },
    "Manrope",
    "Manrope",
  ),
  makePreset(
    "terracotta-cream",
    { ...warm, background: "#FBF0E1", surface: "#FFF9F0", accent: "#A54832" },
    { ...warmDark, accent: "#E99A79" },
    "Newsreader",
    "DM Sans",
  ),
  makePreset(
    "ink-accent",
    {
      ...warm,
      background: "#EFEDE7",
      surface: "#FAF9F5",
      foreground: "#10100F",
      accent: "#7A4938",
    },
    { ...warmDark, accent: "#D28A6F" },
    "Space Grotesk",
    "DM Sans",
  ),
  makePreset(
    "monochrome",
    {
      ...warm,
      background: "#FFFFFF",
      surface: "#F5F5F2",
      foreground: "#111111",
      muted: "#5E5E59",
      border: "#D4D4CE",
      accent: "#111111",
      accentForeground: "#FFFFFF",
    },
    {
      ...warmDark,
      background: "#111111",
      surface: "#1E1E1C",
      accent: "#F2EFE7",
      accentForeground: "#111111",
    },
    "IBM Plex Mono",
    "IBM Plex Sans",
  ),
];

function makePreset(
  presetId: string,
  light: z.input<typeof colorSet>,
  dark: z.input<typeof colorSet>,
  headingFont: string,
  bodyFont: string,
): Theme {
  return themeSchema.parse({
    presetId,
    mode: "system",
    colors: { light, dark },
    typography: {
      headingFont,
      bodyFont,
      baseSize: 16,
      scale: 1.2,
      headingWeight: 400,
      bodyWeight: 400,
      letterSpacing: -0.04,
    },
    shape: { radius: "md", borderStyle: "hairline" },
    spacing: { density: "comfortable" },
    motion: { level: "subtle", smoothScroll: true, revealOnScroll: true },
    imageStyle: {
      aspectRatio: "natural",
      corners: "md",
      hoverEffect: "lift",
    },
  });
}
