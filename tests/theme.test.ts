import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  meetsWcagAA,
  validateThemeContrast,
} from "@/src/lib/theme/contrast";
import { COLOR_KEYS } from "@/src/lib/theme/colors";
import {
  normalizeSiteContentForSave,
  areSiteContentsEqual,
} from "@/src/lib/admin/content-helpers";
import seed from "@/content/site.json";
import { siteContentSchema } from "@/src/lib/content/schema";
import {
  THEME_PRESETS,
  normalizeTheme,
  themeSchema,
  hexColorSchema,
} from "@/src/lib/theme/schema";
import { themeToCssVariables } from "@/src/lib/theme/tokens";

describe("theme system", () => {
  it("provides restrained non-blue presets", () => {
    expect(THEME_PRESETS).toHaveLength(5);
    expect(
      THEME_PRESETS.every(
        (preset) => !JSON.stringify(preset).includes("gradient"),
      ),
    ).toBe(true);
    expect(
      THEME_PRESETS.every(
        (preset) =>
          !Object.values(preset.colors.light).some((color) =>
            /#(?:[0-9a-f]{2})?00(?:[0-9a-f]{2})/i.test(color),
          ),
      ),
    ).toBe(true);
  });
  it("calculates WCAG contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(meetsWcagAA("#000000", "#ffffff")).toBe(true);
    expect(meetsWcagAA("#777777", "#ffffff")).toBe(false);
  });
  it("reports required pairs and emits CSS tokens", () => {
    const preset = THEME_PRESETS[0];
    expect(validateThemeContrast(preset)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ pair: "Primary button text", minimum: 4.5 }),
        expect.objectContaining({
          pair: "Control boundary on background",
          minimum: 3,
        }),
      ]),
    );
    expect(themeToCssVariables(preset)).toContain("--theme-accent");
  });
});

describe("theme lifecycle invariants", () => {
  it.each(THEME_PRESETS)("ships accessible palettes: $presetId", (preset) => {
    expect(
      validateThemeContrast(preset).filter((check) => !check.passes),
    ).toEqual([]);
  });
  it("emits every token for each mode without leaking the other palette", () => {
    const theme = normalizeTheme();
    for (const mode of ["light", "dark"] as const) {
      const css = themeToCssVariables(theme, mode);
      for (const key of COLOR_KEYS)
        expect(css).toContain(`--theme-${key}: ${theme.colors[mode][key]};`);
      expect(css).not.toContain("@media");
      expect(css).toContain(`color-scheme: ${mode}`);
    }
    expect(themeToCssVariables(theme, "system")).toContain(
      "@media (prefers-color-scheme: dark)",
    );
    expect(themeToCssVariables(theme, "dark", "#preview")).toContain(
      "#preview {",
    );
  });
  it.each(["red", "#fff", "#12345g", "#123456; color:red", ""])(
    "rejects invalid colors: %s",
    (value) => {
      expect(hexColorSchema.safeParse(value).success).toBe(false);
    },
  );
  it("normalizes legacy missing themes and control borders without mutating input", () => {
    expect(normalizeTheme().mode).toBe("light");
    const legacy = structuredClone(THEME_PRESETS[0]);
    const colors: Partial<typeof legacy.colors.light> = {
      ...legacy.colors.light,
    };
    delete colors.controlBorder;
    const parsed = themeSchema.parse({
      ...legacy,
      colors: { ...legacy.colors, light: colors },
    });
    expect(parsed.colors.light.controlBorder).toBe(colors.muted);
    expect(parsed.colors.dark).toEqual(legacy.colors.dark);
  });
  it("preserves all settings, detects theme-only changes and retains independent palettes", () => {
    const base = { ...siteContentSchema.parse(seed), theme: normalizeTheme() };
    const next = structuredClone(base);
    next.theme.colors.light.accent = "#704030";
    const saved = normalizeSiteContentForSave(next);
    expect(saved.theme).toEqual(next.theme);
    expect(saved.theme?.colors.dark).toEqual(base.theme.colors.dark);
    expect(areSiteContentsEqual(base, next)).toBe(false);
    expect(saved.sections).toEqual(next.sections);
  });
  it("checks actual text, button, muted and boundary combinations", () => {
    const theme = normalizeTheme();
    theme.colors.dark.accentForeground = theme.colors.dark.accent;
    theme.colors.light.controlBorder = theme.colors.light.background;
    theme.colors.light.muted = theme.colors.light.surface;
    const failures = validateThemeContrast(theme).filter(
      (check) => !check.passes,
    );
    expect(failures).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          mode: "dark",
          pair: "Primary button text",
          ratio: 1,
        }),
        expect.objectContaining({
          mode: "light",
          pair: "Control boundary on background",
          ratio: 1,
        }),
        expect.objectContaining({
          mode: "light",
          pair: "muted text on surface",
          ratio: 1,
        }),
      ]),
    );
    expect(meetsWcagAA("#777777", "#ffffff", true)).toBe(true);
  });
});
