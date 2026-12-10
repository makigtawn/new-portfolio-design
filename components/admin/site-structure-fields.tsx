"use client";
import type { SiteContent } from "@/src/lib/content/schema";
import { getSections, getNavigation } from "@/src/lib/content/sections";
import { Button } from "@/components/ui/button";
import { ImageField } from "./image-field";
import { NumberField } from "./appearance-fields";

export function SiteStructureFields({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: (content: SiteContent) => void;
}) {
  const sections = getSections(content);
  const navigation = getNavigation(content)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const updateSection = (
    index: number,
    patch: Partial<(typeof sections)[number]>,
  ) =>
    onChange({
      ...content,
      sections: sections.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    });
  const move = (
    kind: "sections" | "navigation",
    index: number,
    delta: number,
  ) => {
    const source = kind === "sections" ? sections : navigation;
    const items = [...source];
    [items[index], items[index + delta]] = [items[index + delta], items[index]];
    onChange({
      ...content,
      [kind]: items.map((item, i) => ({ ...item, sortOrder: i })),
    });
  };
  return (
    <>
      <fieldset className="border-line space-y-4 rounded-lg border p-5">
        <legend>Homepage sections</legend>
        {sections.map((section, index) => (
          <details key={section.id} className="border-line rounded border p-3">
            <summary className="cursor-pointer capitalize">
              {section.id}
            </summary>
            <div className="mt-3 space-y-3">
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={section.visible}
                  onChange={(e) =>
                    updateSection(index, { visible: e.target.checked })
                  }
                />
                Show {section.id}
              </label>
              {section.id !== "hero" ? (
                <>
                  <label className="block">
                    Section title
                    <input
                      className="field-control mt-1"
                      value={section.title}
                      onChange={(e) =>
                        updateSection(index, { title: e.target.value })
                      }
                    />
                  </label>
                  <label className="block">
                    Section description
                    <textarea
                      className="field-control mt-1"
                      value={section.subtitle}
                      onChange={(e) =>
                        updateSection(index, { subtitle: e.target.value })
                      }
                    />
                  </label>
                </>
              ) : null}
              {!["hero", "contact"].includes(section.id) ? (
                <label className="block">
                  Section background
                  <select
                    className="field-control mt-1"
                    value={section.background}
                    onChange={(e) =>
                      updateSection(index, {
                        background: e.target.value as "background" | "surface",
                      })
                    }
                  >
                    <option value="background">Page background</option>
                    <option value="surface">Surface</option>
                  </select>
                </label>
              ) : null}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={index === 0}
                  onClick={() => move("sections", index, -1)}
                >
                  Move {section.id} up
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={index === sections.length - 1}
                  onClick={() => move("sections", index, 1)}
                >
                  Move {section.id} down
                </Button>
              </div>
              {!["hero", "contact"].includes(section.id) ? (
                <details>
                  <summary className="cursor-pointer">Section image</summary>
                  <ImageField
                    id={`section-${section.id}`}
                    label={`${section.id} image`}
                    src={section.image?.src ?? ""}
                    alt={section.image?.alt ?? ""}
                    onChangeSrc={(src) =>
                      updateSection(index, {
                        image: {
                          ...section.image,
                          src,
                          alt: section.image?.alt || section.title,
                        },
                      })
                    }
                    onChangeAlt={(alt) => {
                      if (section.image)
                        updateSection(index, {
                          image: { ...section.image, alt },
                        });
                    }}
                  />
                  {section.image ? (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(["focalX", "focalY"] as const).map((key) => (
                          <NumberField
                            key={key}
                            label={`${section.id} ${key === "focalX" ? "horizontal" : "vertical"} focal point`}
                            min={0}
                            max={1}
                            step={0.05}
                            value={section.image?.[key] ?? 0.5}
                            onChange={(value) => {
                              if (section.image)
                                updateSection(index, {
                                  image: { ...section.image, [key]: value },
                                });
                            }}
                          />
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          updateSection(index, { image: undefined })
                        }
                      >
                        Remove section image
                      </Button>
                    </>
                  ) : null}
                </details>
              ) : null}
            </div>
          </details>
        ))}
      </fieldset>
      <fieldset className="border-line space-y-4 rounded-lg border p-5">
        <legend>Navigation</legend>
        {navigation.map((item, index) => (
          <div key={index} className="border-line space-y-2 border-b pb-4">
            <label className="block">
              Navigation label {index + 1}
              <input
                className="field-control"
                value={item.label}
                onChange={(e) =>
                  onChange({
                    ...content,
                    navigation: navigation.map((n, i) =>
                      i === index ? { ...n, label: e.target.value } : n,
                    ),
                  })
                }
              />
            </label>
            <label className="block">
              Navigation target {index + 1}
              <input
                className="field-control"
                value={item.href}
                onChange={(e) =>
                  onChange({
                    ...content,
                    navigation: navigation.map((n, i) =>
                      i === index ? { ...n, href: e.target.value } : n,
                    ),
                  })
                }
              />
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={item.visible}
                onChange={(e) =>
                  onChange({
                    ...content,
                    navigation: navigation.map((n, i) =>
                      i === index ? { ...n, visible: e.target.checked } : n,
                    ),
                  })
                }
              />
              Visible
            </label>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={index === 0}
                onClick={() => move("navigation", index, -1)}
              >
                Move link {index + 1} up
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={index === navigation.length - 1}
                onClick={() => move("navigation", index, 1)}
              >
                Move link {index + 1} down
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  onChange({
                    ...content,
                    navigation: navigation.filter((_, i) => i !== index),
                  })
                }
              >
                Remove link {index + 1}
              </Button>
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            onChange({
              ...content,
              navigation: [
                ...navigation,
                {
                  label: "New link",
                  href: "/",
                  visible: true,
                  sortOrder: navigation.length,
                },
              ],
            })
          }
        >
          Add navigation link
        </Button>
      </fieldset>
    </>
  );
}
