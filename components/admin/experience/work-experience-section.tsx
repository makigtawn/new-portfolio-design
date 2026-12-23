"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { ReorderControls } from "@/components/ui/reorder-controls";
import {
  createNewExperience,
  moveArrayItem,
  type ExperienceItem,
} from "@/src/lib/admin/content-helpers";

type WorkExperienceSectionProps = {
  experience: ExperienceItem[];
  errorsByPath: Record<string, string>;
  onChange: (experience: ExperienceItem[]) => void;
  onRequestDelete: (index: number, label: string) => void;
};

export function WorkExperienceSection({
  experience,
  errorsByPath,
  onChange,
  onRequestDelete,
}: WorkExperienceSectionProps) {
  function updateExp(index: number, patch: Partial<ExperienceItem>) {
    onChange(
      experience.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item,
      ),
    );
  }

  return (
    <section aria-labelledby="work-exp-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="work-exp-heading" className="text-lg font-medium">
            Work experience
          </h2>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange([...experience, createNewExperience()])}
        >
          <Plus aria-hidden="true" size={16} />
          Add role
        </Button>
      </div>

      {experience.length === 0 ? (
        <div className="border-line bg-wash/30 rounded-lg border p-6 text-sm">
          <p className="text-muted">
            No experience entries yet. Add a role to display it on your
            portfolio.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {experience.map((entry, index) => {
            const prefix = `experience.${index}`;
            return (
              <fieldset
                key={index}
                className="border-line space-y-4 rounded-lg border p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <legend className="text-sm font-medium">
                    {entry.role || entry.company || `Role ${index + 1}`}
                  </legend>
                  <ReorderControls
                    index={index}
                    total={experience.length}
                    itemLabel={`role ${index + 1}`}
                    onMoveUp={() =>
                      onChange(moveArrayItem(experience, index, index - 1))
                    }
                    onMoveDown={() =>
                      onChange(moveArrayItem(experience, index, index + 1))
                    }
                    onRemove={() =>
                      onRequestDelete(
                        index,
                        entry.role || entry.company || "this role",
                      )
                    }
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <TextField
                    id={`exp-company-${index}`}
                    label="Company or context"
                    type="text"
                    value={entry.company}
                    error={errorsByPath[`${prefix}.company`]}
                    onChange={(event) =>
                      updateExp(index, { company: event.currentTarget.value })
                    }
                  />
                  <TextField
                    id={`exp-role-${index}`}
                    label="Role title"
                    type="text"
                    value={entry.role}
                    error={errorsByPath[`${prefix}.role`]}
                    onChange={(event) =>
                      updateExp(index, { role: event.currentTarget.value })
                    }
                  />
                  <TextField
                    id={`exp-period-${index}`}
                    label="Period"
                    type="text"
                    value={entry.period}
                    placeholder="2024 - Present"
                    error={errorsByPath[`${prefix}.period`]}
                    onChange={(event) =>
                      updateExp(index, { period: event.currentTarget.value })
                    }
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">Highlights</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateExp(index, {
                          highlights: [...entry.highlights, ""],
                        })
                      }
                    >
                      <Plus aria-hidden="true" size={14} />
                      Add bullet
                    </Button>
                  </div>
                  {errorsByPath[`${prefix}.highlights`] ? (
                    <p className="text-accent text-xs">
                      Error: {errorsByPath[`${prefix}.highlights`]}
                    </p>
                  ) : null}
                  {entry.highlights.map((bullet, bulletIndex) => (
                    <div key={bulletIndex} className="flex items-start gap-2">
                      <label
                        htmlFor={`exp-${index}-highlight-${bulletIndex}`}
                        className="sr-only"
                      >
                        Highlight {bulletIndex + 1}
                      </label>
                      <input
                        id={`exp-${index}-highlight-${bulletIndex}`}
                        type="text"
                        value={bullet}
                        aria-invalid={Boolean(
                          errorsByPath[`${prefix}.highlights.${bulletIndex}`],
                        )}
                        onChange={(event) => {
                          const val = event.currentTarget.value;
                          updateExp(index, {
                            highlights: entry.highlights.map((h, idx) =>
                              idx === bulletIndex ? val : h,
                            ),
                          });
                        }}
                        className="field-control flex-1 text-sm"
                      />
                      <button
                        type="button"
                        aria-label={`Remove highlight ${bulletIndex + 1}`}
                        disabled={entry.highlights.length <= 1}
                        onClick={() =>
                          updateExp(index, {
                            highlights: entry.highlights.filter(
                              (_, idx) => idx !== bulletIndex,
                            ),
                          })
                        }
                        className="text-muted hover:text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-md disabled:opacity-40"
                      >
                        <Trash2 aria-hidden="true" size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={entry.visible}
                    onChange={(event) =>
                      updateExp(index, { visible: event.currentTarget.checked })
                    }
                  />
                  Visible on the public website
                </label>
              </fieldset>
            );
          })}
        </div>
      )}
    </section>
  );
}
