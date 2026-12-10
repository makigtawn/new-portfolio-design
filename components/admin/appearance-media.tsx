"use client";
import type { SiteContent } from "@/src/lib/content/schema";
import { ImageField } from "./image-field";
import { NumberField } from "./appearance-fields";
import { Button } from "@/components/ui/button";

export function AppearanceMedia({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
}) {
  const hero = content.hero.image ?? content.profile.photo;
  return (
    <details className="border-line rounded-lg border p-5">
      <summary className="cursor-pointer font-medium">
        Logo and hero image
      </summary>
      <div className="mt-5 space-y-5">
        <ImageField
          id="appearance-logo"
          label="Website logo"
          src={content.profile.logo?.src ?? ""}
          alt={content.profile.logo?.alt ?? ""}
          onChangeSrc={(src) =>
            onChange({
              ...content,
              profile: {
                ...content.profile,
                logo: {
                  src,
                  alt: content.profile.logo?.alt || content.profile.name,
                },
              },
            })
          }
          onChangeAlt={(alt) => {
            if (content.profile.logo)
              onChange({
                ...content,
                profile: {
                  ...content.profile,
                  logo: { ...content.profile.logo, alt },
                },
              });
          }}
        />
        {content.profile.logo ? (
          <Button
            variant="outline"
            type="button"
            onClick={() =>
              onChange({
                ...content,
                profile: { ...content.profile, logo: undefined },
              })
            }
          >
            Remove logo
          </Button>
        ) : null}
        <ImageField
          id="appearance-hero"
          label="Hero image"
          src={hero.src}
          alt={hero.alt}
          onChangeSrc={(src) =>
            onChange({
              ...content,
              hero: { ...content.hero, image: { ...hero, src } },
            })
          }
          onChangeAlt={(alt) =>
            onChange({
              ...content,
              hero: { ...content.hero, image: { ...hero, alt } },
            })
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {(["focalX", "focalY"] as const).map((key) => (
            <NumberField
              key={key}
              label={
                key === "focalX"
                  ? "Hero horizontal focal point"
                  : "Hero vertical focal point"
              }
              min={0}
              max={1}
              step={0.05}
              value={hero[key] ?? 0.5}
              onChange={(value) =>
                onChange({
                  ...content,
                  hero: { ...content.hero, image: { ...hero, [key]: value } },
                })
              }
            />
          ))}
        </div>
        {content.hero.image ? (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onChange({
                ...content,
                hero: { ...content.hero, image: undefined },
              })
            }
          >
            Use profile photo
          </Button>
        ) : null}
      </div>
    </details>
  );
}
