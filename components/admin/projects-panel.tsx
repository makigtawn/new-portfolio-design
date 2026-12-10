"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ProjectForm } from "@/components/admin/projects/project-form";
import { ProjectList } from "@/components/admin/projects/project-list";
import { ProjectPreviewDialog } from "@/components/admin/projects/project-preview-dialog";
import { createNewProject } from "@/src/lib/admin/content-helpers";
import type { Project } from "@/src/lib/content/schema";

type ProjectsPanelProps = {
  projects: Project[];
  savedSlugs: ReadonlySet<string>;
  errorsByPath: Record<string, string>;
  onChange: (projects: Project[]) => void;
};

export function ProjectsPanel({
  projects,
  savedSlugs,
  errorsByPath,
  onChange,
}: ProjectsPanelProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [slugAutoSync, setSlugAutoSync] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  const activeIndex =
    selectedIndex !== null && selectedIndex < projects.length
      ? selectedIndex
      : null;
  const activeProject = activeIndex !== null ? projects[activeIndex] : null;
  const featuredCount = projects.filter((project) => project.featured).length;

  function updateProjectAt(index: number, patch: Partial<Project>) {
    onChange(
      projects.map((project, idx) =>
        idx === index ? { ...project, ...patch } : project,
      ),
    );
  }

  function handleAddProject() {
    const existingSlugs = projects.map((p) => p.slug);
    const created = createNewProject(existingSlugs);
    const next = [...projects, created];
    onChange(next);
    setSelectedIndex(next.length - 1);
    setSlugAutoSync(true);
  }

  function handleConfirmDelete() {
    if (deleteTarget === null || projects.length <= 1) {
      setDeleteTarget(null);
      return;
    }
    const next = projects.filter((_, index) => index !== deleteTarget);
    if (!next.some((project) => project.featured) && next[0]) {
      next[0] = { ...next[0], featured: true };
    }
    onChange(next);
    if (activeIndex === deleteTarget) {
      setSelectedIndex(null);
    } else if (activeIndex !== null && activeIndex > deleteTarget) {
      setSelectedIndex(activeIndex - 1);
    }
    setDeleteTarget(null);
  }

  return (
    <>
      {activeProject !== null && activeIndex !== null ? (
        <ProjectForm
          project={activeProject}
          index={activeIndex}
          totalProjects={projects.length}
          featuredCount={featuredCount}
          slugAutoSync={slugAutoSync}
          errorsByPath={errorsByPath}
          onChangeSlugAutoSync={setSlugAutoSync}
          onUpdate={(patch) => updateProjectAt(activeIndex, patch)}
          onBack={() => {
            setSelectedIndex(null);
            setSlugAutoSync(false);
          }}
          onPreview={() => setPreviewProject(activeProject)}
          onDelete={() => setDeleteTarget(activeIndex)}
        />
      ) : (
        <ProjectList
          projects={projects}
          featuredCount={featuredCount}
          errorsByPath={errorsByPath}
          onAdd={handleAddProject}
          onReorder={onChange}
          onToggleFeatured={(index) =>
            updateProjectAt(index, { featured: !projects[index]?.featured })
          }
          onPreview={setPreviewProject}
          onEdit={(index) => {
            setSelectedIndex(index);
            setSlugAutoSync(false);
          }}
          onDelete={setDeleteTarget}
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Delete "${projects[deleteTarget ?? 0]?.title || "this project"}"?`}

        confirmLabel="Delete project"
        cancelLabel="Keep project"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ProjectPreviewDialog
        project={previewProject}
        isPublishedSlug={
          previewProject ? savedSlugs.has(previewProject.slug) : false
        }
        onClose={() => setPreviewProject(null)}
      />
    </>
  );
}
