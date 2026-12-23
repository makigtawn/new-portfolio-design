"use client";

import { ProjectGalleryFields } from "./project-gallery-fields";
import { ProjectStackFields } from "./project-stack-fields";
import { ProjectLinkFields } from "./project-link-fields";
import { ArrowLeft, Eye, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/form-field";
import { ImageFocalFields } from "@/components/admin/image-focal-fields";
import { ImageField } from "@/components/admin/image-field";
import type { Project } from "@/src/lib/content/schema";
import { slugFromTitle } from "@/src/lib/content/slug";

type ProjectFormProps = {
  project: Project;
  index: number;
  totalProjects: number;
  featuredCount: number;
  slugAutoSync: boolean;
  errorsByPath: Record<string, string>;
  onChangeSlugAutoSync: (value: boolean) => void;
  onUpdate: (patch: Partial<Project>) => void;
  onBack: () => void;
  onPreview: () => void;
  onDelete: () => void;
};

export function ProjectForm({
  project,
  index,
  totalProjects,
  featuredCount,
  slugAutoSync,
  errorsByPath,
  onChangeSlugAutoSync,
  onUpdate,
  onBack,
  onPreview,
  onDelete,
}: ProjectFormProps) {
  const errPrefix = `projects.${index}`;
  const isOnlyFeatured = project.featured && featuredCount === 1;
  const stackError = errorsByPath[`${errPrefix}.stack`];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft aria-hidden="true" size={14} />
          Back to projects
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onPreview}>
            <Eye aria-hidden="true" size={14} />
            Preview
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={totalProjects <= 1}
            onClick={onDelete}
          >
            <Trash2 aria-hidden="true" size={14} />
            Delete project
          </Button>
        </div>
      </div>

      {/* Basics */}
      <fieldset className="border-line space-y-5 rounded-lg border p-5">
        <legend className="px-1 text-sm font-medium">Project basics</legend>

        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            id="project-title"
            label="Title"
            type="text"
            value={project.title}
            error={errorsByPath[`${errPrefix}.title`]}
            onChange={(event) => {
              const title = event.currentTarget.value;
              if (slugAutoSync) {
                const generated = slugFromTitle(title);
                onUpdate({
                  title,
                  ...(generated ? { slug: generated } : {}),
                });
              } else {
                onUpdate({ title });
              }
            }}
          />

          <div>
            <TextField
              id="project-slug"
              label="URL slug"
              type="text"
              value={project.slug}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              error={errorsByPath[`${errPrefix}.slug`]}
              labelAction={
                <button
                  type="button"
                  onClick={() => {
                    const generated = slugFromTitle(project.title);
                    if (generated) {
                      onUpdate({ slug: generated });
                      onChangeSlugAutoSync(false);
                    }
                  }}
                  className="text-muted hover:text-ink inline-flex items-center gap-1 text-xs underline underline-offset-2"
                >
                  <Sparkles aria-hidden="true" size={12} />
                  Generate from title
                </button>
              }
              onChange={(event) => {
                onChangeSlugAutoSync(false);
                onUpdate({ slug: event.currentTarget.value });
              }}
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-[1fr_10rem]">
          <TextField
            id="project-role"
            label="Role"
            type="text"
            value={project.role}
            placeholder="Full-stack developer · AI integration"
            error={errorsByPath[`${errPrefix}.role`]}
            onChange={(event) => onUpdate({ role: event.currentTarget.value })}
          />
          <TextField
            id="project-year"
            label="Year"
            type="text"
            value={project.year}
            placeholder="2025"
            error={errorsByPath[`${errPrefix}.year`]}
            onChange={(event) => onUpdate({ year: event.currentTarget.value })}
          />
        </div>

        <TextAreaField
          id="project-summary"
          label="Summary"
          rows={2}
          value={project.summary}
          error={errorsByPath[`${errPrefix}.summary`]}
          onChange={(event) => onUpdate({ summary: event.currentTarget.value })}
        />

        <div className="border-line flex items-start gap-3 border-t pt-4">
          <input
            id="project-featured"
            type="checkbox"
            checked={project.featured}
            disabled={isOnlyFeatured}
            onChange={(event) =>
              onUpdate({ featured: event.currentTarget.checked })
            }
            className="accent-accent mt-1 size-4 shrink-0"
          />
          <div>
            <label htmlFor="project-featured" className="text-sm font-medium">
              Featured on homepage
            </label>
          </div>
        </div>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={project.visible}
            onChange={(event) =>
              onUpdate({ visible: event.currentTarget.checked })
            }
            className="accent-accent size-4"
          />
          <span className="text-sm font-medium">
            Visible on the public website
          </span>
        </label>
      </fieldset>

      {/* Cover Image */}
      <ImageField
        id={`project-cover-${index}`}
        label="Cover image"

        src={project.cover.src}
        alt={project.cover.alt}
        srcError={errorsByPath[`${errPrefix}.cover.src`]}
        altError={errorsByPath[`${errPrefix}.cover.alt`]}
        onChangeSrc={(src) => onUpdate({ cover: { ...project.cover, src } })}
        onChangeAlt={(alt) => onUpdate({ cover: { ...project.cover, alt } })}
      />

      <ImageFocalFields
        image={project.cover}
        label="Project cover"
        onChange={(cover) => onUpdate({ cover })}
      />
      <ProjectGalleryFields gallery={project.gallery} onUpdate={onUpdate} />
      {/* Case Study Details */}
      <fieldset className="border-line space-y-5 rounded-lg border p-5">
        <legend className="px-1 text-sm font-medium">Case study details</legend>

        <TextAreaField
          id="project-problem"
          label="Problem"
          rows={3}
          value={project.problem}
          error={errorsByPath[`${errPrefix}.problem`]}
          onChange={(event) => onUpdate({ problem: event.currentTarget.value })}
        />

        <TextAreaField
          id="project-approach"
          label="Approach"
          rows={3}
          value={project.approach}
          error={errorsByPath[`${errPrefix}.approach`]}
          onChange={(event) =>
            onUpdate({ approach: event.currentTarget.value })
          }
        />

        <TextAreaField
          id="project-outcome"
          label="Outcome"
          rows={3}
          value={project.outcome}
          error={errorsByPath[`${errPrefix}.outcome`]}
          onChange={(event) => onUpdate({ outcome: event.currentTarget.value })}
        />

        <TextField
          id="project-metric"
          label="Measured metric (optional)"
          type="text"
          value={project.metric ?? ""}
          placeholder="e.g. Reduced average triage wait time by 22%"
          onChange={(event) => onUpdate({ metric: event.currentTarget.value })}
        />
      </fieldset>

      <ProjectStackFields
        stack={project.stack}
        stackError={stackError}
        onUpdate={onUpdate}
      />
      <ProjectLinkFields
        links={project.links}
        errorsByPath={errorsByPath}
        errPrefix={errPrefix}
        onUpdate={onUpdate}
      />
      <fieldset className="border-line space-y-5 rounded-lg border p-5">
        <legend className="px-1 text-sm font-medium">
          Search and social sharing
        </legend>
        <p className="text-muted text-sm">
          Leave these blank to use the project title, summary and cover image.
        </p>
        <TextField
          id={`project-seo-title-${index}`}
          label="Search title (optional)"
          value={project.seo?.title ?? ""}
          onChange={(event) =>
            onUpdate({
              seo: {
                ...project.seo,
                title: event.currentTarget.value || undefined,
              },
            })
          }
        />
        <TextAreaField
          id={`project-seo-description-${index}`}
          label="Search description (optional)"
          rows={2}
          value={project.seo?.description ?? ""}
          onChange={(event) =>
            onUpdate({
              seo: {
                ...project.seo,
                description: event.currentTarget.value || undefined,
              },
            })
          }
        />
        <ImageField
          id={`project-seo-image-${index}`}
          label="Social sharing image (optional)"
          src={project.seo?.ogImage?.src ?? ""}
          alt={project.seo?.ogImage?.alt ?? ""}
          onChangeSrc={(src) =>
            onUpdate({
              seo: {
                ...project.seo,
                ogImage: src
                  ? {
                      src,
                      alt:
                        project.seo?.ogImage?.alt ||
                        `${project.title} social preview`,
                    }
                  : undefined,
              },
            })
          }
          onChangeAlt={(alt) => {
            if (project.seo?.ogImage)
              onUpdate({
                seo: {
                  ...project.seo,
                  ogImage: { ...project.seo.ogImage, alt },
                },
              });
          }}
        />
      </fieldset>
    </div>
  );
}
