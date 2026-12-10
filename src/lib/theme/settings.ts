import { z } from "zod";

export const FONT_STACKS = {
  Lexend: "var(--font-lexend), sans-serif",
  "System Sans": "Arial, Helvetica, sans-serif",
  Georgia: "Georgia, 'Times New Roman', serif",
  Monospace: "'Courier New', monospace",
} as const;
export const FONT_NAMES = [
  "Lexend",
  "System Sans",
  "Georgia",
  "Monospace",
] as const;
const legacyFonts: Record<string, string> = {
  "DM Sans": "Lexend",
  Manrope: "System Sans",
  Newsreader: "Georgia",
  "Space Grotesk": "System Sans",
  "IBM Plex Mono": "Monospace",
  "IBM Plex Sans": "System Sans",
};
export const fontSchema = z
  .string()
  .transform((name) => legacyFonts[name] ?? name)
  .pipe(z.enum(FONT_NAMES));

export const layoutSchema = z.object({
  contentWidth: z.number().min(880).max(1440).default(1200),
  sectionSpace: z.number().min(32).max(160).default(96),
  gutter: z.number().min(12).max(48).default(20),
  headerHeight: z.number().min(64).max(120).default(80),
  navGap: z.number().min(8).max(40).default(20),
  cardPadding: z.number().min(0).max(40).default(0),
  projectColumns: z.number().int().min(1).max(2).default(1),
  heroAlignment: z.enum(["left", "center"]).default("left"),
  heroImagePosition: z.enum(["left", "right", "hidden"]).default("right"),
  headerPosition: z.enum(["static", "sticky"]).default("static"),
  logoDisplay: z.enum(["text", "logo", "both"]).default("both"),
  logoWidth: z.number().min(40).max(200).default(100),
  footerAlignment: z.enum(["left", "center"]).default("left"),
});
export const componentSchema = z.object({
  buttonRadius: z.number().min(0).max(32).default(6),
  buttonSize: z.number().min(14).max(20).default(14),
  buttonWeight: z.number().int().min(400).max(800).default(500),
  shadow: z.enum(["none", "soft", "strong"]).default("none"),
});
