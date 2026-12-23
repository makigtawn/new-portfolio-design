"use client";

import { DEFAULT_SKILL_GROUPS } from "@/src/lib/content/sections";
import { ReorderControls } from "@/components/ui/reorder-controls";
import { moveArrayItem } from "@/src/lib/admin/content-helpers";
import { Button } from "@/components/ui/button";
import { ApproachFields } from "./approach-fields";
import { SiteStructureFields } from "./site-structure-fields";
import type { SiteContent } from "@/src/lib/content/schema";

export function StructurePanel({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
}) {
  const skillGroups = (
    content.skillGroups ??
    DEFAULT_SKILL_GROUPS.map((group, index) => ({ ...group, sortOrder: index }))
  )
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <div className="space-y-8">
      <SiteStructureFields content={content} onChange={onChange} />
      <ApproachFields content={content} onChange={onChange} />
      <fieldset className="border-line space-y-4 rounded-lg border p-5">
        <legend className="px-1 text-sm font-medium">Skill groups</legend>
        {skillGroups.map((group, index) => (
          <div key={index} className="grid gap-3 md:grid-cols-[14rem_1fr]">
            <input
              aria-label={`Skill group ${index + 1} title`}
              value={group.title}
              onChange={(event) =>
                onChange({
                  ...content,
                  skillGroups: skillGroups.map((entry, entryIndex) =>
                    entryIndex === index
                      ? { ...entry, title: event.currentTarget.value }
                      : entry,
                  ),
                })
              }
              className="field-control text-sm"
            />
            <textarea
              aria-label={`Skill group ${index + 1} skills`}
              value={group.skills.join(", ")}
              onChange={(event) =>
                onChange({
                  ...content,
                  skillGroups: skillGroups.map((entry, entryIndex) =>
                    entryIndex === index
                      ? {
                          ...entry,
                          skills: event.currentTarget.value
                            .split(",")
                            .map((skill) => skill.trim())
                            .filter(Boolean),
                        }
                      : entry,
                  ),
                })
              }
              className="field-control text-sm"
              rows={2}
              placeholder="TypeScript, React, Next.js"
            />
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={group.visible}
                onChange={(event) =>
                  onChange({
                    ...content,
                    skillGroups: skillGroups.map((entry, entryIndex) =>
                      entryIndex === index
                        ? { ...entry, visible: event.currentTarget.checked }
                        : entry,
                    ),
                  })
                }
              />
              Visible
            </label>
            <ReorderControls
              index={index}
              total={skillGroups.length}
              itemLabel={`skill group ${index + 1}`}
              onMoveUp={() =>
                onChange({
                  ...content,
                  skillGroups: moveArrayItem(skillGroups, index, index - 1).map(
                    (item, i) => ({ ...item, sortOrder: i }),
                  ),
                })
              }
              onMoveDown={() =>
                onChange({
                  ...content,
                  skillGroups: moveArrayItem(skillGroups, index, index + 1).map(
                    (item, i) => ({ ...item, sortOrder: i }),
                  ),
                })
              }
              onRemove={() =>
                onChange({
                  ...content,
                  skillGroups: skillGroups.filter((_, i) => i !== index),
                })
              }
            />
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            onChange({
              ...content,
              skillGroups: [
                ...skillGroups,
                {
                  title: "",
                  skills: [""],
                  sortOrder: skillGroups.length,
                  visible: true,
                },
              ],
            })
          }
        >
          Add skill group
        </Button>
      </fieldset>
      <fieldset className="border-line space-y-4 rounded-lg border p-5">
        <legend className="px-1 text-sm font-medium">Testimonials</legend>
        {(content.testimonials ?? []).map((testimonial, index) => (
          <div
            key={index}
            className="border-line space-y-3 rounded-md border p-4"
          >
            <textarea
              aria-label={`Testimonial ${index + 1} quote`}
              value={testimonial.quote}
              onChange={(event) =>
                onChange({
                  ...content,
                  testimonials: (content.testimonials ?? []).map(
                    (item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, quote: event.currentTarget.value }
                        : item,
                  ),
                })
              }
              className="field-control text-sm"
              rows={3}
              placeholder="Quote"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                aria-label={`Testimonial ${index + 1} author`}
                value={testimonial.authorName}
                onChange={(event) =>
                  onChange({
                    ...content,
                    testimonials: (content.testimonials ?? []).map(
                      (item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, authorName: event.currentTarget.value }
                          : item,
                    ),
                  })
                }
                className="field-control text-sm"
                placeholder="Author name"
              />
              <input
                aria-label={`Testimonial ${index + 1} role`}
                value={testimonial.authorRole}
                onChange={(event) =>
                  onChange({
                    ...content,
                    testimonials: (content.testimonials ?? []).map(
                      (item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, authorRole: event.currentTarget.value }
                          : item,
                    ),
                  })
                }
                className="field-control text-sm"
                placeholder="Role"
              />
            </div>
            <label className="block text-sm">
              Company (optional)
              <input
                className="field-control mt-1"
                value={testimonial.authorCompany ?? ""}
                onChange={(e) =>
                  onChange({
                    ...content,
                    testimonials: content.testimonials?.map((item, i) =>
                      i === index
                        ? { ...item, authorCompany: e.target.value }
                        : item,
                    ),
                  })
                }
              />
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={testimonial.visible}
                onChange={(e) =>
                  onChange({
                    ...content,
                    testimonials: content.testimonials?.map((item, i) =>
                      i === index
                        ? { ...item, visible: e.target.checked }
                        : item,
                    ),
                  })
                }
              />
              Show testimonial
            </label>
            <ReorderControls
              index={index}
              total={content.testimonials?.length ?? 0}
              itemLabel={`testimonial ${index + 1}`}
              onMoveUp={() =>
                onChange({
                  ...content,
                  testimonials: moveArrayItem(
                    content.testimonials ?? [],
                    index,
                    index - 1,
                  ).map((item, sortOrder) => ({ ...item, sortOrder })),
                })
              }
              onMoveDown={() =>
                onChange({
                  ...content,
                  testimonials: moveArrayItem(
                    content.testimonials ?? [],
                    index,
                    index + 1,
                  ).map((item, sortOrder) => ({ ...item, sortOrder })),
                })
              }
              onRemove={() => {
                if (
                  window.confirm(
                    `Remove testimonial from ${testimonial.authorName || "this person"}?`,
                  )
                )
                  onChange({
                    ...content,
                    testimonials: content.testimonials
                      ?.filter((_, i) => i !== index)
                      .map((item, sortOrder) => ({ ...item, sortOrder })),
                  });
              }}
            />
            <label className="flex items-start gap-2 text-xs">
              <input
                type="checkbox"
                checked={testimonial.consentConfirmed}
                onChange={(event) =>
                  onChange({
                    ...content,
                    testimonials: (content.testimonials ?? []).map(
                      (item, itemIndex) =>
                        itemIndex === index
                          ? {
                              ...item,
                              consentConfirmed: event.currentTarget
                                .checked as true,
                            }
                          : item,
                    ),
                  })
                }
              />{" "}
              I have permission to publish this quote.
            </label>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (
              window.confirm(
                "Do you have permission to publish this testimonial?",
              )
            )
              onChange({
                ...content,
                testimonials: [
                  ...(content.testimonials ?? []),
                  {
                    quote: "",
                    authorName: "",
                    authorRole: "",
                    visible: true,
                    consentConfirmed: true,
                    sortOrder: content.testimonials?.length ?? 0,
                  },
                ],
              });
          }}
        >
          Add testimonial
        </Button>
        {(content.testimonials ?? []).length === 0 ? (
          <p className="text-muted text-xs">No testimonials added.</p>
        ) : null}
      </fieldset>
    </div>
  );
}
