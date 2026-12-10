"use client";

import Link from "next/link";
import { useId } from "react";
import { ExternalLink, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDialog } from "@/src/hooks/use-dialog";
import type { Project } from "@/src/lib/content/schema";
import { cn } from "@/src/lib/utils";

type ProjectPreviewDialogProps = {
  project: Project | null;
  isPublishedSlug: boolean;
  onClose: () => void;
};

export function ProjectPreviewDialog({
  project,
  isPublishedSlug,
  onClose,
}: ProjectPreviewDialogProps) {
  const dialogRef = useDialog({ open: Boolean(project), onClose });
  const titleId = useId();

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      className="border-line bg-paper text-ink m-auto max-h-[88dvh] w-[min(calc(100%-2rem),46rem)] overflow-y-auto rounded-lg border p-6 shadow-2xl"
    >
      {project ? (
        <div className="space-y-6">
          <div className="border-line flex items-start justify-between gap-4 border-b pb-4">
            <div>
              <p className="eyebrow">
                Case study preview · {project.year || "Year"}
              </p>
              <h2
                id={titleId}
                className="mt-2 text-2xl font-normal tracking-tight"
              >
                {project.title || "Untitled project"}
              </h2>
              <p className="text-muted mt-1 text-sm">{project.role}</p>
            </div>
            <button
              type="button"
              autoFocus
              aria-label="Close preview"
              onClick={onClose}
              className="text-muted hover:bg-wash hover:text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-md"
            >
              <X aria-hidden="true" size={18} />
            </button>
          </div>

          <p className="text-muted text-sm leading-relaxed">
            {project.summary || "No summary provided yet."}
          </p>

          <div className="border-line bg-wash overflow-hidden rounded-md border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.cover.src}
              alt={project.cover.alt || project.title}
              className="max-h-72 w-full object-cover"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <span
                key={item}
                className="border-line text-muted rounded border px-2.5 py-1 text-xs"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="space-y-4 text-sm leading-relaxed">
            <div>
              <h2 className="eyebrow">The problem</h2>
              <p className="mt-1">{project.problem || "—"}</p>
            </div>
            <div>
              <h2 className="eyebrow">The approach</h2>
              <p className="text-muted mt-1">{project.approach || "—"}</p>
            </div>
            <div>
              <h2 className="eyebrow">The outcome</h2>
              <p className="mt-1">{project.outcome || "—"}</p>
              {project.metric ? (
                <p className="border-accent text-muted mt-3 border-l-2 pl-3 text-xs">
                  {project.metric}
                </p>
              ) : null}
            </div>
          </div>

          {project.links.length > 0 ? (
            <div className="border-line flex flex-wrap gap-3 border-t pt-4">
              {project.links.map((link, idx) => (
                <a
                  key={`${link.url}-${idx}`}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent inline-flex items-center gap-1.5 text-sm hover:underline"
                >
                  {link.label}
                  <ExternalLink aria-hidden="true" size={13} />
                </a>
              ))}
            </div>
          ) : null}

          <div className="border-line flex flex-wrap justify-between gap-3 border-t pt-4">
            {isPublishedSlug ? (
              <Link
                href={`/work/${project.slug}`}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                )}
              >
                Open live case study
                <ExternalLink aria-hidden="true" size={14} />
              </Link>
            ) : (
              <span className="text-muted text-xs">
                Save changes and deploy to view this route live at{" "}
                <code>/work/{project.slug}</code>.
              </span>
            )}
            <Button type="button" onClick={onClose}>
              Close preview
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
