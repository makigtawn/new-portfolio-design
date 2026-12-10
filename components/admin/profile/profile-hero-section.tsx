"use client";

import { TextAreaField, TextField } from "@/components/ui/form-field";
import type { SiteContent } from "@/src/lib/content/schema";

type HeroContent = SiteContent["hero"];
type HeroCta = HeroContent["primaryCta"];

type ProfileHeroSectionProps = {
  hero: HeroContent;
  errorsByPath: Record<string, string>;
  onUpdateHero: (patch: Partial<HeroContent>) => void;
};

function HeroCtaFields({
  idPrefix,
  heading,
  cta,
  labelError,
  hrefError,
  onChange,
}: {
  idPrefix: string;
  heading: string;
  cta: HeroCta;
  labelError?: string;
  hrefError?: string;
  onChange: (next: HeroCta) => void;
}) {
  return (
    <div className="border-line bg-wash/35 space-y-3 rounded-md border p-4">
      <p className="text-xs font-medium tracking-wider uppercase">{heading}</p>
      <TextField
        id={`${idPrefix}-label`}
        label="Label"
        type="text"
        value={cta.label}
        error={labelError}
        onChange={(event) =>
          onChange({ ...cta, label: event.currentTarget.value })
        }
      />
      <TextField
        id={`${idPrefix}-href`}
        label="Destination (#anchor, /path, or URL)"
        type="text"
        value={cta.href}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        error={hrefError}
        onChange={(event) =>
          onChange({ ...cta, href: event.currentTarget.value })
        }
      />
    </div>
  );
}

export function ProfileHeroSection({
  hero,
  errorsByPath,
  onUpdateHero,
}: ProfileHeroSectionProps) {
  return (
    <fieldset className="border-line space-y-5 rounded-lg border p-5">
      <legend className="px-1 text-sm font-medium">Homepage hero banner</legend>

      <TextAreaField
        id="hero-headline"
        label="Headline"

        rows={2}
        value={hero.headline}
        error={errorsByPath["hero.headline"]}
        onChange={(event) =>
          onUpdateHero({ headline: event.currentTarget.value })
        }
      />

      <TextAreaField
        id="hero-subline"
        label="Subline"
        rows={2}
        value={hero.subline}
        error={errorsByPath["hero.subline"]}
        onChange={(event) =>
          onUpdateHero({ subline: event.currentTarget.value })
        }
      />

      <div className="grid gap-5 md:grid-cols-2">
        <HeroCtaFields
          idPrefix="hero-primary"
          heading="Primary button"
          cta={hero.primaryCta}
          labelError={errorsByPath["hero.primaryCta.label"]}
          hrefError={errorsByPath["hero.primaryCta.href"]}
          onChange={(primaryCta) => onUpdateHero({ primaryCta })}
        />
        <HeroCtaFields
          idPrefix="hero-secondary"
          heading="Secondary button"
          cta={hero.secondaryCta}
          labelError={errorsByPath["hero.secondaryCta.label"]}
          hrefError={errorsByPath["hero.secondaryCta.href"]}
          onChange={(secondaryCta) => onUpdateHero({ secondaryCta })}
        />
      </div>
    </fieldset>
  );
}
