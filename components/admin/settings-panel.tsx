"use client";

import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/form-field";
import { ImageField } from "@/components/admin/image-field";
import { ImportExportSection } from "@/components/admin/settings/import-export-section";
import { RawJsonSection } from "@/components/admin/settings/raw-json-section";
import type { SiteContent } from "@/src/lib/content/schema";

type SettingsPanelProps = {
  content: SiteContent;
  errorsByPath: Record<string, string>;
  onChangeSeo: (seo: SiteContent["seo"]) => void;
  onClearComment: () => void;
  onApplyRawJson: (next: SiteContent) => void;
};

export function SettingsPanel({
  content,
  errorsByPath,
  onChangeSeo,
  onClearComment,
  onApplyRawJson,
}: SettingsPanelProps) {
  return (
    <div className="space-y-8">
      <fieldset className="border-line space-y-5 rounded-lg border p-5">
        <legend className="px-1 text-sm font-medium">SEO &amp; metadata</legend>

        <TextField
          id="seo-site-title"
          label="Site title"
          type="text"
          value={content.seo.siteTitle}
          error={errorsByPath["seo.siteTitle"]}
          onChange={(event) =>
            onChangeSeo({
              ...content.seo,
              siteTitle: event.currentTarget.value,
            })
          }
        />

        <TextAreaField
          id="seo-description"
          label="Meta description"
          rows={3}
          value={content.seo.description}
          error={errorsByPath["seo.description"]}
          onChange={(event) =>
            onChangeSeo({
              ...content.seo,
              description: event.currentTarget.value,
            })
          }
        />
      </fieldset>

      <ImageField
        id="seo-og-image"
        label="Social preview image (Open Graph)"

        src={content.seo.ogImage.src}
        alt={content.seo.ogImage.alt}
        srcError={errorsByPath["seo.ogImage.src"]}
        altError={errorsByPath["seo.ogImage.alt"]}
        allowDynamicRoute
        onChangeSrc={(src) =>
          onChangeSeo({
            ...content.seo,
            ogImage: { ...content.seo.ogImage, src },
          })
        }
        onChangeAlt={(alt) =>
          onChangeSeo({
            ...content.seo,
            ogImage: { ...content.seo.ogImage, alt },
          })
        }
      />

      {content._comment ? (
        <section
          aria-labelledby="comment-heading"
          className="border-line flex flex-wrap items-center justify-between gap-4 rounded-lg border p-5"
        >
          <div className="max-w-xl">
            <h2 id="comment-heading" className="text-sm font-medium">
              Placeholder notice in site.json
            </h2>
            <p className="text-muted mt-1 text-xs leading-relaxed">
              {content._comment}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClearComment}
          >
            Remove _comment notice
          </Button>
        </section>
      ) : null}

      <RawJsonSection content={content} onApplyRawJson={onApplyRawJson} />

      <ImportExportSection />
    </div>
  );
}
