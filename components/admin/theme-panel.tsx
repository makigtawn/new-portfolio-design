"use client";

import { AppearanceSettings } from "./appearance-settings";
import { AppearanceMedia } from "./appearance-media";
import { StructurePanel } from "./structure-panel";
import { AppearancePreview } from "./appearance-preview";
import { useState } from "react";
import {
  THEME_PRESETS,
  normalizeTheme,
  hexColorSchema,
  type Theme,
} from "@/src/lib/theme/schema";
import { COLOR_KEYS, COLOR_TOKENS } from "@/src/lib/theme/colors";
import { validateThemeContrast } from "@/src/lib/theme/contrast";
import type { SiteContent } from "@/src/lib/content/schema";

export function ThemePanel({
  theme,
  content,
  onChange,
  onChangeContent,
}: {
  theme?: Theme;
  content: SiteContent;
  onChange: (theme: Theme) => void;
  onChangeContent: (content: SiteContent) => void;
}) {
  const selected = theme ?? normalizeTheme();
  const defaults = normalizeTheme();
  const safePreview: Theme = {
    ...selected,
    colors: {
      light: { ...selected.colors.light },
      dark: { ...selected.colors.dark },
    },
  };
  for (const mode of ["light", "dark"] as const) {
    for (const key of COLOR_KEYS) {
      if (!hexColorSchema.safeParse(selected.colors[mode][key]).success) {
        safePreview.colors[mode][key] = defaults.colors[mode][key];
      }
    }
  }
  const [previewMode, setPreviewMode] = useState<"light" | "dark">("light");
  const results = validateThemeContrast(selected);
  return (
    <div className="space-y-8">
      <AppearanceSettings theme={selected} onChange={onChange} />
      <AppearanceMedia content={content} onChange={onChangeContent} />
      <details className="border-line rounded-lg border p-5">
        <summary className="cursor-pointer font-medium">
          Sections and navigation
        </summary>
        <div className="mt-5">
          <StructurePanel content={content} onChange={onChangeContent} />
        </div>
      </details>
      <label className="block">
        Visitor theme mode
        <select
          className="field-control mt-2"
          value={selected.mode}
          onChange={(event) =>
            onChange({ ...selected, mode: event.target.value as Theme["mode"] })
          }
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="system">System preference</option>
        </select>
      </label>
      <div className="flex flex-wrap gap-3" aria-label="Theme presets">
        {THEME_PRESETS.map((preset) => (
          <button
            key={preset.presetId}
            type="button"
            className="border-control-line rounded-md border px-4 py-2"
            onClick={() => {
              onChange({
                ...selected,
                presetId: preset.presetId,
                colors: preset.colors,
              });
            }}
          >
            {preset.presetId}
          </button>
        ))}
      </div>
      <details className="border-line rounded-lg border p-5">
        <summary className="cursor-pointer font-medium">
          Fine-tune colors
        </summary>
        <label className="mt-5 block">
          Color set to edit
          <select
            className="field-control mt-2"
            value={previewMode}
            onChange={(event) =>
              setPreviewMode(event.target.value as "light" | "dark")
            }
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {COLOR_KEYS.map((key) => {
            const id = `${previewMode}-${key}`;
            const invalid = hexColorSchema.safeParse(
              selected.colors[previewMode][key],
            ).success
              ? undefined
              : selected.colors[previewMode][key];
            return (
              <div key={id}>
                <label htmlFor={id} className="block text-sm">
                  {COLOR_TOKENS[key]}
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    aria-label={`${COLOR_TOKENS[key]} picker`}
                    type="color"
                    value={safePreview.colors[previewMode][key]}
                    onChange={(event) => {
                      onChange({
                        ...selected,
                        colors: {
                          ...selected.colors,
                          [previewMode]: {
                            ...selected.colors[previewMode],
                            [key]: event.target.value,
                          },
                        },
                      });
                    }}
                  />
                  <input
                    id={id}
                    className="field-control"
                    value={invalid ?? selected.colors[previewMode][key]}
                    aria-invalid={invalid !== undefined}
                    aria-describedby={
                      invalid !== undefined ? `${id}-error` : undefined
                    }
                    onChange={(event) => {
                      const value = event.target.value;
                      // Invalid values stay in draft state so Save/Publish cannot silently use stale colors.
                      onChange({
                        ...selected,
                        colors: {
                          ...selected.colors,
                          [previewMode]: {
                            ...selected.colors[previewMode],
                            [key]: value,
                          },
                        },
                      });
                    }}
                  />
                </div>
                {invalid !== undefined ? (
                  <p id={`${id}-error`} className="text-danger text-sm">
                    Use a six-digit hex color, such as #A54832.
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
        <section aria-label="Contrast checks" className="mt-6">
          <h2 className="font-medium">Accessibility checks</h2>

          <ul className="mt-3 text-sm">
            {results.map((result) => (
              <li
                key={result.mode + result.pair}
                className={result.passes ? "text-success" : "text-danger"}
              >
                {result.mode}: {result.pair} —{" "}
                {Number.isFinite(result.ratio)
                  ? result.ratio.toFixed(2) + ":1"
                  : "Invalid color"}{" "}
                / {result.minimum}:1 {result.passes ? "Pass" : "Fail"}
              </li>
            ))}
          </ul>
        </section>
      </details>

      <AppearancePreview
        content={{ ...content, theme: safePreview }}
        mode={previewMode}
      />
    </div>
  );
}
