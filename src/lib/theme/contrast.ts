function channel(value: number) {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const value = hex.replace("#", "");
  const rgb = [0, 2, 4].map((index) =>
    Number.parseInt(value.slice(index, index + 2), 16),
  );
  return (
    0.2126 * channel(rgb[0]) +
    0.7152 * channel(rgb[1]) +
    0.0722 * channel(rgb[2])
  );
}

export function contrastRatio(foreground: string, background: string): number {
  const light = Math.max(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  const dark = Math.min(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  return (light + 0.05) / (dark + 0.05);
}

export function meetsWcagAA(
  foreground: string,
  background: string,
  largeText = false,
): boolean {
  return contrastRatio(foreground, background) >= (largeText ? 3 : 4.5);
}

import { normalizeTheme, type Theme } from "./schema";
import type { ColorToken } from "./colors";

export function validateThemeContrast(theme: Theme) {
  // Decorative dividers are exempt. controlBorder identifies interactive controls.
  const checks: Array<[ColorToken, ColorToken, number, string]> = [];
  for (const background of ["background", "surface"] as const) {
    for (const text of [
      "foreground",
      "muted",
      "accent",
      "success",
      "warning",
      "danger",
    ] as const) {
      checks.push([text, background, 4.5, `${text} text on ${background}`]);
    }
    checks.push([
      "controlBorder",
      background,
      3,
      `Control boundary on ${background}`,
    ]);
  }
  checks.push(["accentForeground", "accent", 4.5, "Primary button text"]);
  checks.push([
    "secondaryForeground",
    "secondary",
    4.5,
    "Secondary button text",
  ]);
  checks.push(["controlBorder", "secondary", 3, "Secondary button boundary"]);
  checks.push([
    "buttonHoverForeground",
    "buttonHover",
    4.5,
    "Button hover text",
  ]);
  checks.push(["headerForeground", "headerBackground", 4.5, "Header text"]);
  checks.push(["headerForeground", "surface", 4.5, "Header hover text"]);
  checks.push(["link", "headerBackground", 4.5, "Header hover links"]);
  checks.push(["footerForeground", "footerBackground", 4.5, "Footer text"]);
  for (const background of [
    "background",
    "surface",
    "heroBackground",
    "headerBackground",
    "secondary",
  ] as const) {
    checks.push(["focus", background, 3, `Focus ring on ${background}`]);
  }
  for (const background of [
    "background",
    "surface",
    "heroBackground",
  ] as const) {
    checks.push(["link", background, 4.5, `Links on ${background}`]);
  }
  for (const foreground of ["foreground", "muted"] as const)
    checks.push([foreground, "heroBackground", 4.5, `Hero ${foreground}`]);
  checks.push(["controlBorder", "heroBackground", 3, "Hero control boundary"]);
  // Secondary/hover buttons use foreground on surface; inverse footer uses background on foreground.
  checks.push([
    "background",
    "foreground",
    4.5,
    "Inverse footer and hover button text",
  ]);
  return (["light", "dark"] as const).flatMap((mode) =>
    checks.map(([foreground, background, minimum, pair]) => {
      const ratio = contrastRatio(
        theme.colors[mode][foreground],
        theme.colors[mode][background],
      );
      return { mode, pair, ratio, minimum, passes: ratio >= minimum };
    }),
  );
}

export class ThemeContrastError extends Error {
  constructor(public failures: ReturnType<typeof validateThemeContrast>) {
    super(
      failures
        .map(
          (item) =>
            `${item.mode}: ${item.pair} requires ${item.minimum}:1 (currently ${item.ratio.toFixed(2)}:1).`,
        )
        .join(" "),
    );
    this.name = "ThemeContrastError";
  }
}

export function assertThemePublishable(theme?: Theme) {
  const failures = validateThemeContrast(normalizeTheme(theme)).filter(
    (item) => !item.passes,
  );
  if (failures.length) throw new ThemeContrastError(failures);
}
