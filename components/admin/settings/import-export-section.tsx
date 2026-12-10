"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  exportAdminContent,
  importAdminContent,
} from "@/src/services/admin-api";

export function ImportExportSection() {
  const [importStatus, setImportStatus] = useState("");

  async function exportDraft() {
    const result = await exportAdminContent();
    if (!result.ok) {
      setImportStatus(result.error);
      return;
    }
    const url = URL.createObjectURL(result.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = "portfolio-export.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importFile(file: File | undefined) {
    if (!file) return;
    setImportStatus("Validating import…");
    try {
      const parsed = JSON.parse(await file.text()) as { content?: unknown };
      const content = parsed.content ?? parsed;
      const dryRunResult = await importAdminContent(content, true);
      if (!dryRunResult.ok || !dryRunResult.data.changes) {
        setImportStatus(
          dryRunResult.ok ? "Import validation failed." : dryRunResult.error,
        );
        return;
      }
      const { created, updated, removed } = dryRunResult.data.changes;
      if (
        !window.confirm(
          `Import ${created} new, update ${updated}, and remove ${removed} project entries from the draft?`,
        )
      ) {
        setImportStatus("Import cancelled.");
        return;
      }
      const saveResult = await importAdminContent(content, false);
      setImportStatus(
        saveResult.ok
          ? "Import saved to the draft. Reload the editor to review it."
          : "Import could not be saved.",
      );
    } catch {
      setImportStatus("Choose a valid JSON export file.");
    }
  }

  return (
    <section className="border-line rounded-lg border p-5">
      <h2 className="text-sm font-medium">Import and export</h2>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => void exportDraft()}
        >
          Export draft
        </Button>
        <label className="border-line inline-flex min-h-11 cursor-pointer items-center rounded-md border px-3 text-sm font-medium">
          Import JSON
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) =>
              void importFile(event.currentTarget.files?.[0])
            }
          />
        </label>
      </div>
      {importStatus ? (
        <p role="status" className="text-muted mt-3 text-xs">
          {importStatus}
        </p>
      ) : null}
    </section>
  );
}
