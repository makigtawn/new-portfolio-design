"use client";

import type {
  AdminSectionId,
  ValidationIssue,
} from "@/src/lib/admin/content-helpers";
import { cn } from "@/src/lib/utils";

type AdminStatusBannersProps = {
  status: { kind: "idle" | "saved" | "published" | "error"; message: string };
  validationIssues: ValidationIssue[];
  onSelectSection: (section: AdminSectionId) => void;
};

export function AdminStatusBanners({
  status,
  validationIssues,
  onSelectSection,
}: AdminStatusBannersProps) {
  return (
    <>
      {status.message ? (
        <div
          role={status.kind === "error" ? "alert" : "status"}
          className={cn(
            status.kind === "published"
              ? "border-success bg-paper text-ink fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-lg border px-5 py-3 text-sm shadow-lg sm:top-6"
              : "mt-5 rounded-md border px-4 py-3 text-sm",
            status.kind === "error"
              ? "border-accent bg-accent/8 text-ink"
              : status.kind !== "published" && "border-line bg-wash text-ink",
          )}
        >
          {status.message}
        </div>
      ) : null}

      {validationIssues.length > 0 ? (
        <div
          role="alert"
          className="border-accent bg-accent/8 mt-5 rounded-md border p-4 text-sm"
        >
          <p className="font-medium">
            Fix {validationIssues.length} validation{" "}
            {validationIssues.length === 1 ? "issue" : "issues"} before saving:
          </p>
          <ul className="mt-2 space-y-1.5">
            {validationIssues.slice(0, 6).map((issue, index) => (
              <li
                key={`${issue.path}-${index}`}
                className="flex flex-wrap items-baseline gap-2"
              >
                <button
                  type="button"
                  onClick={() => onSelectSection(issue.section)}
                  className="text-accent font-medium underline underline-offset-2 hover:opacity-80"
                >
                  {issue.label}
                </button>
                <span className="text-muted">— {issue.message}</span>
              </li>
            ))}
            {validationIssues.length > 6 ? (
              <li className="text-muted text-xs">
                +{validationIssues.length - 6} more issues shown inline in
                highlighted sections.
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </>
  );
}
