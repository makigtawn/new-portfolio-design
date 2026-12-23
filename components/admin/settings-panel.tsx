"use client";

import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/form-field";
import { ImageField } from "@/components/admin/image-field";
import { ImportExportSection } from "@/components/admin/settings/import-export-section";
import { RawJsonSection } from "@/components/admin/settings/raw-json-section";
import { PublicCopySection } from "@/components/admin/settings/public-copy-section";
import type { SiteContent } from "@/src/lib/content/schema";

type SettingsPanelProps = {
  content: SiteContent;
  errorsByPath: Record<string, string>;
  onChangeSeo: (seo: SiteContent["seo"]) => void;
  onClearComment: () => void;
  onApplyRawJson: (next: SiteContent) => void;
  onChangeContent: (next: SiteContent) => void;
};

export function SettingsPanel({
  content,
  errorsByPath,
  onChangeSeo,
  onClearComment,
  onApplyRawJson,
  onChangeContent,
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

      <ImageField
        id="seo-favicon"
        label="Browser icon (favicon)"
        src={content.seo.favicon?.src ?? ""}
        alt={content.seo.favicon?.alt ?? "Site favicon"}
        onChangeSrc={(src) =>
          onChangeSeo({
            ...content.seo,
            favicon: src
              ? {
                  src,
                  alt: content.seo.favicon?.alt ?? "Site favicon",
                }
              : undefined,
          })
        }
        onChangeAlt={(alt) => {
          if (content.seo.favicon)
            onChangeSeo({
              ...content.seo,
              favicon: { ...content.seo.favicon, alt },
            });
        }}
      />

      <details className="border-line rounded-lg border p-5">
        <summary className="cursor-pointer text-sm font-medium">
          Site labels and utility-page text
        </summary>
        <div className="mt-5">
          <PublicCopySection content={content} onChange={onChangeContent} />
        </div>
      </details>

      {content._comment ? (
        <section
          aria-labelledby="comment-heading"
          className="border-line flex flex-wrap items-center justify-between gap-4 rounded-lg border p-5"
        >
          <div className="max-w-xl">
            <h2 id="comment-heading" className="text-sm font-medium">
              Placeholder notice in site.json
            </h2>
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

      <details className="border-line rounded-lg border p-5">
        <summary className="cursor-pointer text-sm font-medium">
          Advanced tools
        </summary>
        <div className="mt-5 space-y-5">
          <ImportExportSection />
          <RawJsonSection content={content} onApplyRawJson={onApplyRawJson} />
        </div>
      </details>
    </div>
  );
}
