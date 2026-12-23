"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReorderControls } from "@/components/ui/reorder-controls";
import {
  createNewAchievement,
  createNewCertification,
  moveArrayItem,
  type AchievementItem,
  type CertificationItem,
} from "@/src/lib/admin/content-helpers";

export function CredentialsSection({
  certifications,
  achievements,
  onChangeCertifications,
  onChangeAchievements,
}: {
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  onChangeCertifications: (items: CertificationItem[]) => void;
  onChangeAchievements: (items: AchievementItem[]) => void;
}) {
  return (
    <div className="border-line space-y-8 border-t pt-8">
      <fieldset className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <legend className="text-lg font-medium">Certifications</legend>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onChangeCertifications([
                ...certifications,
                {
                  ...createNewCertification(),
                  sortOrder: certifications.length,
                },
              ])
            }
          >
            <Plus aria-hidden="true" size={16} /> Add certification
          </Button>
        </div>
        {certifications.map((item, index) => (
          <div
            key={index}
            className="border-line space-y-3 rounded-lg border p-5"
          >
            <div className="flex justify-end">
              <ReorderControls
                index={index}
                total={certifications.length}
                itemLabel={`certification ${index + 1}`}
                onMoveUp={() =>
                  onChangeCertifications(
                    moveArrayItem(certifications, index, index - 1).map(
                      (entry, sortOrder) => ({ ...entry, sortOrder }),
                    ),
                  )
                }
                onMoveDown={() =>
                  onChangeCertifications(
                    moveArrayItem(certifications, index, index + 1).map(
                      (entry, sortOrder) => ({ ...entry, sortOrder }),
                    ),
                  )
                }
                onRemove={() =>
                  window.confirm(
                    `Remove certification "${item.title || `Certification ${index + 1}`}"?`,
                  ) &&
                  onChangeCertifications(
                    certifications
                      .filter((_, itemIndex) => itemIndex !== index)
                      .map((entry, sortOrder) => ({ ...entry, sortOrder })),
                  )
                }
              />
            </div>
            {(["title", "issuer", "period", "url"] as const).map((field) => (
              <label key={field} className="block text-sm capitalize">
                {field}
                <input
                  className="field-control mt-1"
                  value={item[field] ?? ""}
                  onChange={(event) =>
                    onChangeCertifications(
                      certifications.map((entry, itemIndex) =>
                        itemIndex === index
                          ? { ...entry, [field]: event.currentTarget.value }
                          : entry,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <label className="block text-sm">
              Description (optional)
              <textarea
                className="field-control mt-1"
                value={item.description ?? ""}
                onChange={(event) =>
                  onChangeCertifications(
                    certifications.map((entry, itemIndex) =>
                      itemIndex === index
                        ? { ...entry, description: event.currentTarget.value }
                        : entry,
                    ),
                  )
                }
              />
            </label>
            <VisibilityToggle
              checked={item.visible}
              onChange={(visible) =>
                onChangeCertifications(
                  certifications.map((entry, itemIndex) =>
                    itemIndex === index ? { ...entry, visible } : entry,
                  ),
                )
              }
            />
          </div>
        ))}
      </fieldset>

      <fieldset className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <legend className="text-lg font-medium">Achievements</legend>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onChangeAchievements([
                ...achievements,
                { ...createNewAchievement(), sortOrder: achievements.length },
              ])
            }
          >
            <Plus aria-hidden="true" size={16} /> Add achievement
          </Button>
        </div>
        {achievements.map((item, index) => (
          <div
            key={index}
            className="border-line space-y-3 rounded-lg border p-5"
          >
            <ReorderControls
              index={index}
              total={achievements.length}
              itemLabel={`achievement ${index + 1}`}
              onMoveUp={() =>
                onChangeAchievements(
                  moveArrayItem(achievements, index, index - 1).map(
                    (entry, sortOrder) => ({ ...entry, sortOrder }),
                  ),
                )
              }
              onMoveDown={() =>
                onChangeAchievements(
                  moveArrayItem(achievements, index, index + 1).map(
                    (entry, sortOrder) => ({ ...entry, sortOrder }),
                  ),
                )
              }
              onRemove={() =>
                window.confirm(
                  `Remove achievement "${item.title || `Achievement ${index + 1}`}"?`,
                ) &&
                onChangeAchievements(
                  achievements
                    .filter((_, itemIndex) => itemIndex !== index)
                    .map((entry, sortOrder) => ({ ...entry, sortOrder })),
                )
              }
            />
            <label className="block text-sm">
              Title
              <input
                className="field-control mt-1"
                value={item.title}
                onChange={(event) =>
                  onChangeAchievements(
                    achievements.map((entry, itemIndex) =>
                      itemIndex === index
                        ? { ...entry, title: event.currentTarget.value }
                        : entry,
                    ),
                  )
                }
              />
            </label>
            <label className="block text-sm">
              Year (optional)
              <input
                className="field-control mt-1"
                value={item.year ?? ""}
                onChange={(event) =>
                  onChangeAchievements(
                    achievements.map((entry, itemIndex) =>
                      itemIndex === index
                        ? { ...entry, year: event.currentTarget.value }
                        : entry,
                    ),
                  )
                }
              />
            </label>
            <label className="block text-sm">
              Description
              <textarea
                className="field-control mt-1"
                value={item.description}
                onChange={(event) =>
                  onChangeAchievements(
                    achievements.map((entry, itemIndex) =>
                      itemIndex === index
                        ? { ...entry, description: event.currentTarget.value }
                        : entry,
                    ),
                  )
                }
              />
            </label>
            <VisibilityToggle
              checked={item.visible}
              onChange={(visible) =>
                onChangeAchievements(
                  achievements.map((entry, itemIndex) =>
                    itemIndex === index ? { ...entry, visible } : entry,
                  ),
                )
              }
            />
          </div>
        ))}
      </fieldset>
    </div>
  );
}

function VisibilityToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      Visible on the public website
    </label>
  );
}
