"use client";
import { FONT_NAMES } from "@/src/lib/theme/settings";
import { normalizeTheme, type Theme } from "@/src/lib/theme/schema";
import { NumberField, ChoiceField, ToggleField } from "./appearance-fields";
import { Button } from "@/components/ui/button";

export function AppearanceSettings({
  theme,
  onChange,
}: {
  theme: Theme;
  onChange: (theme: Theme) => void;
}) {
  return (
    <div className="space-y-5">
      <details className="border-line rounded-lg border p-5">
        <summary className="cursor-pointer font-medium">Typography</summary>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <ChoiceField
            label="Heading font"
            value={theme.typography.headingFont}
            choices={FONT_NAMES}
            onChange={(headingFont) =>
              onChange({
                ...theme,
                typography: { ...theme.typography, headingFont },
              })
            }
          />
          <ChoiceField
            label="Body font"
            value={theme.typography.bodyFont}
            choices={FONT_NAMES}
            onChange={(bodyFont) =>
              onChange({
                ...theme,
                typography: { ...theme.typography, bodyFont },
              })
            }
          />
          {(
            [
              ["baseSize", "Body font size (px)", 14, 20, 1],
              ["heroSize", "Hero heading size (px)", 40, 100, 1],
              ["headingSize", "Section heading size (px)", 28, 76, 1],
              ["scale", "Subheading size scale", 1.125, 1.333, 0.001],
              ["headingWeight", "Heading weight", 400, 800, 100],
              ["bodyWeight", "Body weight", 400, 700, 100],
              ["lineHeight", "Body line height", 1.4, 2, 0.05],
              ["headingLineHeight", "Heading line height", 1, 1.5, 0.05],
              ["letterSpacing", "Heading letter spacing", -0.1, 0.2, 0.01],
            ] as const
          ).map(([key, label, min, max, step]) => (
            <NumberField
              key={key}
              label={label}
              value={theme.typography[key]}
              min={min}
              max={max}
              step={step}
              onChange={(value) =>
                onChange({
                  ...theme,
                  typography: { ...theme.typography, [key]: value },
                })
              }
            />
          ))}
        </div>
      </details>
      <details className="border-line rounded-lg border p-5">
        <summary className="cursor-pointer font-medium">
          Layout, header and footer
        </summary>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["contentWidth", "Content width (px)", 880, 1440],
              ["sectionSpace", "Section spacing (px)", 32, 160],
              ["gutter", "Page side spacing (px)", 12, 48],
              ["headerHeight", "Header height (px)", 64, 120],
              ["navGap", "Navigation spacing (px)", 8, 40],
              ["cardPadding", "Card padding (px)", 0, 40],
              ["projectColumns", "Desktop project columns", 1, 2],
              ["logoWidth", "Logo width (px)", 40, 200],
            ] as const
          ).map(([key, label, min, max]) => (
            <NumberField
              key={key}
              label={label}
              value={theme.layout[key]}
              min={min}
              max={max}
              onChange={(value) =>
                onChange({
                  ...theme,
                  layout: { ...theme.layout, [key]: value },
                })
              }
            />
          ))}
          <ChoiceField
            label="Visual density"
            value={theme.spacing.density}
            choices={["compact", "comfortable", "spacious"]}
            onChange={(density) =>
              onChange({ ...theme, spacing: { ...theme.spacing, density } })
            }
          />
          <ChoiceField
            label="Hero alignment"
            value={theme.layout.heroAlignment}
            choices={["left", "center"]}
            onChange={(heroAlignment) =>
              onChange({ ...theme, layout: { ...theme.layout, heroAlignment } })
            }
          />
          <ChoiceField
            label="Hero image placement"
            value={theme.layout.heroImagePosition}
            choices={["left", "right", "hidden"]}
            onChange={(heroImagePosition) =>
              onChange({
                ...theme,
                layout: { ...theme.layout, heroImagePosition },
              })
            }
          />
          <ChoiceField
            label="Header position"
            value={theme.layout.headerPosition}
            choices={["static", "sticky"]}
            onChange={(headerPosition) =>
              onChange({
                ...theme,
                layout: { ...theme.layout, headerPosition },
              })
            }
          />
          <ChoiceField
            label="Brand display"
            value={theme.layout.logoDisplay}
            choices={["text", "logo", "both"]}
            onChange={(logoDisplay) =>
              onChange({ ...theme, layout: { ...theme.layout, logoDisplay } })
            }
          />
          <ChoiceField
            label="Footer alignment"
            value={theme.layout.footerAlignment}
            choices={["left", "center"]}
            onChange={(footerAlignment) =>
              onChange({
                ...theme,
                layout: { ...theme.layout, footerAlignment },
              })
            }
          />
        </div>
      </details>
      <details className="border-line rounded-lg border p-5">
        <summary className="cursor-pointer font-medium">
          Components, images and motion
        </summary>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <ChoiceField
            label="Card and input corners"
            value={theme.shape.radius}
            choices={["none", "sm", "md", "lg", "pill"]}
            onChange={(radius) =>
              onChange({ ...theme, shape: { ...theme.shape, radius } })
            }
          />
          <ChoiceField
            label="Decorative borders"
            value={theme.shape.borderStyle}
            choices={["none", "hairline", "solid"]}
            onChange={(borderStyle) =>
              onChange({ ...theme, shape: { ...theme.shape, borderStyle } })
            }
          />
          <ChoiceField
            label="Shadow intensity"
            value={theme.components.shadow}
            choices={["none", "soft", "strong"]}
            onChange={(shadow) =>
              onChange({
                ...theme,
                components: { ...theme.components, shadow },
              })
            }
          />
          <NumberField
            label="Button radius (px)"
            min={0}
            max={32}
            value={theme.components.buttonRadius}
            onChange={(buttonRadius) =>
              onChange({
                ...theme,
                components: { ...theme.components, buttonRadius },
              })
            }
          />
          <NumberField
            label="Button font size (px)"
            min={14}
            max={20}
            value={theme.components.buttonSize}
            onChange={(buttonSize) =>
              onChange({
                ...theme,
                components: { ...theme.components, buttonSize },
              })
            }
          />
          <NumberField
            label="Button font weight"
            min={400}
            max={800}
            step={100}
            value={theme.components.buttonWeight}
            onChange={(buttonWeight) =>
              onChange({
                ...theme,
                components: { ...theme.components, buttonWeight },
              })
            }
          />
          <ChoiceField
            label="Project image proportions"
            value={theme.imageStyle.aspectRatio}
            choices={["natural", "square", "portrait", "landscape"]}
            onChange={(aspectRatio) =>
              onChange({
                ...theme,
                imageStyle: { ...theme.imageStyle, aspectRatio },
              })
            }
          />
          <ChoiceField
            label="Image corners"
            value={theme.imageStyle.corners}
            choices={["none", "sm", "md", "lg"]}
            onChange={(corners) =>
              onChange({
                ...theme,
                imageStyle: { ...theme.imageStyle, corners },
              })
            }
          />
          <ChoiceField
            label="Image hover effect"
            value={theme.imageStyle.hoverEffect}
            choices={["none", "lift", "zoom"]}
            onChange={(hoverEffect) =>
              onChange({
                ...theme,
                imageStyle: { ...theme.imageStyle, hoverEffect },
              })
            }
          />
          <ChoiceField
            label="Hero image shape"
            value={theme.imageStyle.heroShape}
            choices={["circle", "rounded", "square"]}
            onChange={(heroShape) =>
              onChange({
                ...theme,
                imageStyle: { ...theme.imageStyle, heroShape },
              })
            }
          />
          <NumberField
            label="Hero image size (px)"
            min={80}
            max={320}
            value={theme.imageStyle.heroSize}
            onChange={(heroSize) =>
              onChange({
                ...theme,
                imageStyle: { ...theme.imageStyle, heroSize },
              })
            }
          />
          <ChoiceField
            label="Animation level"
            value={theme.motion.level}
            choices={["none", "subtle", "expressive"]}
            onChange={(level) =>
              onChange({ ...theme, motion: { ...theme.motion, level } })
            }
          />
          <ToggleField
            label="Smooth scrolling"
            value={theme.motion.smoothScroll}
            onChange={(smoothScroll) =>
              onChange({ ...theme, motion: { ...theme.motion, smoothScroll } })
            }
          />
          <ToggleField
            label="Reveal sections on scroll"
            value={theme.motion.revealOnScroll}
            onChange={(revealOnScroll) =>
              onChange({
                ...theme,
                motion: { ...theme.motion, revealOnScroll },
              })
            }
          />
        </div>
      </details>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          if (
            window.confirm(
              "Reset appearance to defaults? Content and images will be kept. Save and publish when ready.",
            )
          )
            onChange(normalizeTheme());
        }}
      >
        Reset appearance to defaults
      </Button>
    </div>
  );
}
