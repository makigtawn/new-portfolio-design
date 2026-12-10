"use client";

import { ArrowDown, ArrowUp, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { moveArrayItem } from "@/src/lib/admin/content-helpers";
import type { Project } from "@/src/lib/content/schema";

type ProjectListProps = {
  projects: Project[];
  featuredCount: number;
  errorsByPath: Record<string, string>;
  onAdd: () => void;
  onReorder: (next: Project[]) => void;
  onToggleFeatured: (index: number) => void;
  onPreview: (project: Project) => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
};

function getProjectErrorCount(
  errorsByPath: Record<string, string>,
  index: number,
): number {
  const prefix = `projects.${index}.`;
  return Object.keys(errorsByPath).filter(
    (key) => key === `projects.${index}` || key.startsWith(prefix),
  ).length;
}

export function ProjectList({
  projects,
  featuredCount,
  errorsByPath,
  onAdd,
  onReorder,
  onToggleFeatured,
  onPreview,
  onEdit,
  onDelete,
}: ProjectListProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted text-sm">
          {projects.length} project{projects.length === 1 ? "" : "s"} ·{" "}
          {featuredCount} featured on homepage
        </p>
        <Button type="button" onClick={onAdd}>
          <Plus aria-hidden="true" size={16} />
          New project
        </Button>
      </div>

      {errorsByPath.projects ? (
        <p role="alert" className="text-accent text-sm">
          Error: {errorsByPath.projects}
        </p>
      ) : null}

      <ul className="border-line divide-line divide-y rounded-lg border">
        {projects.map((project, index) => {
          const itemErrors = getProjectErrorCount(errorsByPath, index);
          const isOnlyFeatured = project.featured && featuredCount === 1;
          return (
            <li
              key={`${project.slug}-${index}`}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="border-line bg-wash hidden aspect-4/3 w-24 shrink-0 overflow-hidden rounded border sm:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.cover.src}
                    alt={project.cover.alt || project.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-base font-medium">
                      {project.title || "Untitled project"}
                    </h2>
                    {project.featured ? (
                      <span className="border-accent/40 bg-accent/10 text-accent rounded-full border px-2 py-0.5 text-[11px] font-medium">
                        Featured
                      </span>
                    ) : (
                      <span className="border-line bg-wash text-muted rounded-full border px-2 py-0.5 text-[11px]">
                        Hidden on home
                      </span>
                    )}
                    {itemErrors > 0 ? (
                      <span className="text-accent text-xs font-medium">
                        {itemErrors} error{itemErrors === 1 ? "" : "s"}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-muted mt-1 text-xs">
                    {project.year || "No year"} · {project.role || "No role"} ·{" "}
                    <code>/work/{project.slug || "—"}</code>
                  </p>
                  <p className="text-muted mt-1.5 line-clamp-2 text-sm">
                    {project.summary || "No summary yet."}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                <button
                  type="button"
                  aria-label={`Move ${project.title || "project"} up`}
                  disabled={index === 0}
                  onClick={() =>
                    onReorder(moveArrayItem(projects, index, index - 1))
                  }
                  className="border-control-line hover:bg-wash inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border disabled:opacity-40"
                >
                  <ArrowUp aria-hidden="true" size={14} />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${project.title || "project"} down`}
                  disabled={index === projects.length - 1}
                  onClick={() =>
                    onReorder(moveArrayItem(projects, index, index + 1))
                  }
                  className="border-control-line hover:bg-wash inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border disabled:opacity-40"
                >
                  <ArrowDown aria-hidden="true" size={14} />
                </button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isOnlyFeatured}
                  title={
                    isOnlyFeatured
                      ? "At least one project must stay featured on the homepage."
                      : undefined
                  }
                  onClick={() => onToggleFeatured(index)}
                  className="min-h-10"
                >
                  {project.featured ? "Unfeature" : "Feature"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onPreview(project)}
                  className="min-h-10"
                >
                  <Eye aria-hidden="true" size={14} />
                  Preview
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(index)}
                  className="min-h-10"
                >
                  <Pencil aria-hidden="true" size={14} />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete ${project.title || "project"}`}
                  disabled={projects.length <= 1}
                  onClick={() => onDelete(index)}
                  className="text-muted hover:text-ink min-h-10"
                >
                  <Trash2 aria-hidden="true" size={14} />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
