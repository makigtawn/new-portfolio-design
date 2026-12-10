"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { normalizeSiteContentForSave } from "@/src/lib/admin/content-helpers";
import { siteContentSchema, type SiteContent } from "@/src/lib/content/schema";

type RawJsonSectionProps = {
  content: SiteContent;
  onApplyRawJson: (next: SiteContent) => void;
};

export function RawJsonSection({
  content,
  onApplyRawJson,
}: RawJsonSectionProps) {
  const formattedJson = JSON.stringify(
    normalizeSiteContentForSave(content),
    null,
    2,
  );
  const [rawJsonDraft, setRawJsonDraft] = useState<string | null>(null);
  const [rawError, setRawError] = useState("");
  const [rawSuccess, setRawSuccess] = useState("");
  const [copied, setCopied] = useState(false);

  const rawJson = rawJsonDraft ?? formattedJson;

  async function copyJson() {
    try {
      await navigator.clipboard?.writeText(rawJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function applyJson() {
    setRawError("");
    setRawSuccess("");
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson) as unknown;
    } catch {
      setRawError("Enter valid JSON syntax before applying.");
      return;
    }
    const result = siteContentSchema.safeParse(parsed);
    if (!result.success) {
      const first = result.error.issues[0];
      setRawError(
        first
          ? `${first.path.join(".") || "value"}: ${first.message}`
          : "JSON does not match the site content schema.",
      );
      return;
    }
    onApplyRawJson(result.data);
    setRawJsonDraft(null);
    setRawSuccess("Applied JSON to draft. Click Save all changes to publish.");
  }

  return (
    <details className="border-line rounded-lg border p-5">
      <summary className="cursor-pointer text-sm font-medium">
        Advanced: inspect or edit raw JSON
      </summary>

      <div className="mt-4 space-y-3">
        <label htmlFor="advanced-raw-json" className="sr-only">
          Full portfolio content as JSON
        </label>
        <textarea
          id="advanced-raw-json"
          value={rawJson}
          spellCheck={false}
          onChange={(event) => {
            setRawJsonDraft(event.currentTarget.value);
            setRawError("");
            setRawSuccess("");
          }}
          className="field-control admin-textarea min-h-72 text-xs"
        />
        {rawError ? (
          <p role="alert" className="text-accent text-xs">
            Error: {rawError}
          </p>
        ) : null}
        {rawSuccess ? (
          <p role="status" className="text-muted text-xs">
            {rawSuccess}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={applyJson}>
            Apply JSON to draft
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void copyJson()}
          >
            {copied ? (
              <>
                <Check aria-hidden="true" size={14} />
                Copied
              </>
            ) : (
              <>
                <Copy aria-hidden="true" size={14} />
                Copy JSON
              </>
            )}
          </Button>
        </div>
      </div>
    </details>
  );
}
