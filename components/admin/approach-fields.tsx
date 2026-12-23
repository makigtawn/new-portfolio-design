"use client";
import type { SiteContent } from "@/src/lib/content/schema";
import { DEFAULT_APPROACH_STEPS } from "@/src/lib/content/sections";
import { Button } from "@/components/ui/button";
import { ReorderControls } from "@/components/ui/reorder-controls";
import { moveArrayItem } from "@/src/lib/admin/content-helpers";
export function ApproachFields({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
}) {
  const steps = (
    content.approachSteps ??
    DEFAULT_APPROACH_STEPS.map((step, index) => ({ ...step, sortOrder: index }))
  )
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const update = (next: typeof steps) =>
    onChange({
      ...content,
      approachSteps: next.map((item, index) => ({ ...item, sortOrder: index })),
    });
  return (
    <fieldset className="border-line space-y-4 rounded-lg border p-5">
      <legend>Approach steps</legend>
      {steps
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((step, index) => (
          <div key={index} className="space-y-3">
            {(["number", "title", "copy"] as const).map((key) => (
              <label key={key} className="block text-sm">
                Step {index + 1} {key}
                <input
                  className="field-control mt-1"
                  value={step[key]}
                  onChange={(event) =>
                    update(
                      steps.map((item, i) =>
                        i === index
                          ? { ...item, [key]: event.target.value }
                          : item,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={step.visible}
                onChange={(event) =>
                  update(
                    steps.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, visible: event.currentTarget.checked }
                        : item,
                    ),
                  )
                }
              />
              Visible
            </label>
            <ReorderControls
              index={index}
              total={steps.length}
              itemLabel={`step ${index + 1}`}
              onMoveUp={() => update(moveArrayItem(steps, index, index - 1))}
              onMoveDown={() => update(moveArrayItem(steps, index, index + 1))}
              onRemove={() => update(steps.filter((_, i) => i !== index))}
            />
          </div>
        ))}
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          update([
            ...steps,
            {
              number: String(steps.length + 1).padStart(2, "0"),
              title: "",
              copy: "",
              sortOrder: steps.length,
              visible: true,
            },
          ])
        }
      >
        Add approach step
      </Button>
    </fieldset>
  );
}
