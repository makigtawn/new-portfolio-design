"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { ReorderControls } from "@/components/ui/reorder-controls";
import {
  createNewEducation,
  moveArrayItem,
  type EducationItem,
} from "@/src/lib/admin/content-helpers";

type EducationSectionProps = {
  education: EducationItem[];
  errorsByPath: Record<string, string>;
  onChange: (education: EducationItem[]) => void;
  onRequestDelete: (index: number, label: string) => void;
};

export function EducationSection({
  education,
  errorsByPath,
  onChange,
  onRequestDelete,
}: EducationSectionProps) {
  function updateEdu(index: number, patch: Partial<EducationItem>) {
    onChange(
      education.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item,
      ),
    );
  }

  return (
    <section
      aria-labelledby="education-heading"
      className="border-line space-y-5 border-t pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="education-heading" className="text-lg font-medium">
            Education (optional)
          </h2>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange([...education, createNewEducation()])}
        >
          <Plus aria-hidden="true" size={16} />
          Add education
        </Button>
      </div>

      {education.length === 0 ? (
        <div className="border-line bg-wash/30 rounded-lg border p-6 text-sm">
          <p className="text-muted">No education entries added yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {education.map((entry, index) => {
            const prefix = `education.${index}`;
            const highlights = entry.highlights ?? [];
            return (
              <fieldset
                key={index}
                className="border-line space-y-4 rounded-lg border p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <legend className="text-sm font-medium">
                    {entry.program ||
                      entry.institution ||
                      `Education ${index + 1}`}
                  </legend>
                  <ReorderControls
                    index={index}
                    total={education.length}
                    itemLabel={`education ${index + 1}`}
                    onMoveUp={() =>
                      onChange(moveArrayItem(education, index, index - 1))
                    }
                    onMoveDown={() =>
                      onChange(moveArrayItem(education, index, index + 1))
                    }
                    onRemove={() =>
                      onRequestDelete(
                        index,
                        entry.program ||
                          entry.institution ||
                          "this education entry",
                      )
                    }
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <TextField
                    id={`edu-institution-${index}`}
                    label="Institution"
                    type="text"
                    value={entry.institution}
                    error={errorsByPath[`${prefix}.institution`]}
                    onChange={(event) =>
                      updateEdu(index, {
                        institution: event.currentTarget.value,
                      })
                    }
                  />
                  <TextField
                    id={`edu-program-${index}`}
                    label="Program / Degree"
                    type="text"
                    value={entry.program}
                    error={errorsByPath[`${prefix}.program`]}
                    onChange={(event) =>
                      updateEdu(index, { program: event.currentTarget.value })
                    }
                  />
                  <TextField
                    id={`edu-period-${index}`}
                    label="Period"
                    type="text"
                    value={entry.period}
                    placeholder="2022 - 2026"
                    error={errorsByPath[`${prefix}.period`]}
                    onChange={(event) =>
                      updateEdu(index, { period: event.currentTarget.value })
                    }
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      Coursework or notes (optional)
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateEdu(index, { highlights: [...highlights, ""] })
                      }
                    >
                      <Plus aria-hidden="true" size={14} />
                      Add note
                    </Button>
                  </div>
                  {highlights.map((note, noteIndex) => (
                    <div key={noteIndex} className="flex items-start gap-2">
                      <label
                        htmlFor={`edu-${index}-highlight-${noteIndex}`}
                        className="sr-only"
                      >
                        Coursework note {noteIndex + 1}
                      </label>
                      <input
                        id={`edu-${index}-highlight-${noteIndex}`}
                        type="text"
                        value={note}
                        onChange={(event) => {
                          const val = event.currentTarget.value;
                          updateEdu(index, {
                            highlights: highlights.map((h, idx) =>
                              idx === noteIndex ? val : h,
                            ),
                          });
                        }}
                        className="field-control flex-1 text-sm"
                      />
                      <button
                        type="button"
                        aria-label={`Remove coursework note ${noteIndex + 1}`}
                        onClick={() =>
                          updateEdu(index, {
                            highlights: highlights.filter(
                              (_, idx) => idx !== noteIndex,
                            ),
                          })
                        }
                        className="text-muted hover:text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-md"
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
                      updateEdu(index, { visible: event.currentTarget.checked })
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
