"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageField } from "@/components/admin/image-field";
import { ReorderControls } from "@/components/ui/reorder-controls";
import { TextAreaField, TextField } from "@/components/ui/form-field";
import { moveArrayItem } from "@/src/lib/admin/content-helpers";
import { slugFromTitle } from "@/src/lib/content/slug";
import type { SiteContent } from "@/src/lib/content/schema";

type Page = SiteContent["pages"][number];

export function PagesPanel({
  pages,
  onChange,
}: {
  pages: Page[];
  onChange: (pages: Page[]) => void;
}) {
  const [expandedPage, setExpandedPage] = useState<number | null>(null);
  const update = (index: number, patch: Partial<Page>) =>
    onChange(
      pages.map((page, i) => (i === index ? { ...page, ...patch } : page)),
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted text-sm">
          Build simple public pages from reusable text, image and callout
          blocks.
        </p>
        <Button
          type="button"
          onClick={() => {
            setExpandedPage(pages.length);
            onChange([
              ...pages,
              {
                slug: `new-page-${pages.length + 1}`,
                title: "New page",
                description: "Add a short page description.",
                visible: true,
                includeInNavigation: true,
                sortOrder: pages.length,
                seo: {},
                blocks: [
                  {
                    id: "introduction",
                    title: "Introduction",
                    body: "Add the page content here.",
                    layout: "text",
                    background: "background",
                    visible: true,
                    sortOrder: 0,
                  },
                ],
              },
            ]);
          }}
        >
          <Plus aria-hidden="true" size={16} /> New page
        </Button>
      </div>

      {pages.length === 0 ? (
        <div className="border-line bg-wash/30 rounded-lg border p-6">
          <h2 className="font-medium">No custom pages yet</h2>
        </div>
      ) : null}

      {pages.map((page, pageIndex) => (
        <details
          key={`${page.slug}-${pageIndex}`}
          open={expandedPage === pageIndex || undefined}
          onToggle={(event) =>
            setExpandedPage(event.currentTarget.open ? pageIndex : null)
          }
          className="border-line rounded-lg border p-5"
        >
          <summary className="cursor-pointer font-medium">
            {page.title || "Untitled page"}
            <span className="text-muted ml-2 text-xs font-normal">
              /pages/{page.slug} · {page.visible ? "Public" : "Hidden"}
            </span>
          </summary>
          <div className="mt-5 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id={`page-${pageIndex}-title`}
                label="Page title"
                value={page.title}
                onChange={(event) => {
                  const title = event.currentTarget.value;
                  update(pageIndex, { title });
                }}
              />
              <TextField
                id={`page-${pageIndex}-slug`}
                label="URL slug"
                value={page.slug}
                hint={`Public URL: /pages/${page.slug || "page-name"}`}
                onChange={(event) =>
                  update(pageIndex, {
                    slug: slugFromTitle(event.currentTarget.value),
                  })
                }
              />
            </div>
            <TextAreaField
              id={`page-${pageIndex}-description`}
              label="Page summary"
              rows={2}
              value={page.description}
              onChange={(event) =>
                update(pageIndex, { description: event.currentTarget.value })
              }
            />
            <div className="flex flex-wrap gap-5">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={page.visible}
                  onChange={(event) =>
                    update(pageIndex, { visible: event.currentTarget.checked })
                  }
                />
                Publicly visible
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={page.includeInNavigation}
                  onChange={(event) =>
                    update(pageIndex, {
                      includeInNavigation: event.currentTarget.checked,
                    })
                  }
                />
                Add to site navigation
              </label>
            </div>

            <fieldset className="border-line space-y-4 rounded-md border p-4">
              <legend className="px-1 text-sm font-medium">Page SEO</legend>
              <TextField
                id={`page-${pageIndex}-seo-title`}
                label="Search title (optional)"
                value={page.seo.title ?? ""}
                onChange={(event) =>
                  update(pageIndex, {
                    seo: {
                      ...page.seo,
                      title: event.currentTarget.value || undefined,
                    },
                  })
                }
              />
              <TextAreaField
                id={`page-${pageIndex}-seo-description`}
                label="Search description (optional)"
                rows={2}
                value={page.seo.description ?? ""}
                onChange={(event) =>
                  update(pageIndex, {
                    seo: {
                      ...page.seo,
                      description: event.currentTarget.value || undefined,
                    },
                  })
                }
              />
            </fieldset>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-medium">Page sections</h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    update(pageIndex, {
                      blocks: [
                        ...page.blocks,
                        {
                          id: `section-${page.blocks.length + 1}`,
                          title: "New section",
                          body: "Add section content.",
                          layout: "text",
                          background: "background",
                          visible: true,
                          sortOrder: page.blocks.length,
                        },
                      ],
                    })
                  }
                >
                  <Plus aria-hidden="true" size={14} /> Add section
                </Button>
              </div>
              {page.blocks.map((block, blockIndex) => (
                <div
                  key={`${block.id}-${blockIndex}`}
                  className="border-line space-y-4 rounded-md border p-4"
                >
                  <div className="flex justify-end">
                    <ReorderControls
                      index={blockIndex}
                      total={page.blocks.length}
                      itemLabel={`section ${blockIndex + 1}`}
                      onMoveUp={() =>
                        update(pageIndex, {
                          blocks: moveArrayItem(
                            page.blocks,
                            blockIndex,
                            blockIndex - 1,
                          ).map((item, sortOrder) => ({ ...item, sortOrder })),
                        })
                      }
                      onMoveDown={() =>
                        update(pageIndex, {
                          blocks: moveArrayItem(
                            page.blocks,
                            blockIndex,
                            blockIndex + 1,
                          ).map((item, sortOrder) => ({ ...item, sortOrder })),
                        })
                      }
                      onRemove={() => {
                        if (
                          page.blocks.length > 1 &&
                          window.confirm(`Remove "${block.title}"?`)
                        )
                          update(pageIndex, {
                            blocks: page.blocks
                              .filter((_, i) => i !== blockIndex)
                              .map((item, sortOrder) => ({
                                ...item,
                                sortOrder,
                              })),
                          });
                      }}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id={`page-${pageIndex}-block-${blockIndex}-title`}
                      label="Section title"
                      value={block.title}
                      onChange={(event) =>
                        update(pageIndex, {
                          blocks: page.blocks.map((item, i) =>
                            i === blockIndex
                              ? { ...item, title: event.currentTarget.value }
                              : item,
                          ),
                        })
                      }
                    />
                    <label className="block text-sm font-medium">
                      Layout
                      <select
                        className="field-control mt-1.5"
                        value={block.layout}
                        onChange={(event) =>
                          update(pageIndex, {
                            blocks: page.blocks.map((item, i) =>
                              i === blockIndex
                                ? {
                                    ...item,
                                    layout: event.currentTarget.value as
                                      "text" | "split" | "callout",
                                  }
                                : item,
                            ),
                          })
                        }
                      >
                        <option value="text">Text</option>
                        <option value="split">Text and image</option>
                        <option value="callout">Callout</option>
                      </select>
                    </label>
                  </div>
                  <TextAreaField
                    id={`page-${pageIndex}-block-${blockIndex}-body`}
                    label="Section content"
                    rows={5}
                    value={block.body}
                    onChange={(event) =>
                      update(pageIndex, {
                        blocks: page.blocks.map((item, i) =>
                          i === blockIndex
                            ? { ...item, body: event.currentTarget.value }
                            : item,
                        ),
                      })
                    }
                  />
                  {block.layout === "split" ? (
                    <ImageField
                      id={`page-${pageIndex}-block-${blockIndex}-image`}
                      label="Section image"
                      src={block.image?.src ?? ""}
                      alt={block.image?.alt ?? ""}
                      onChangeSrc={(src) =>
                        update(pageIndex, {
                          blocks: page.blocks.map((item, i) =>
                            i === blockIndex
                              ? {
                                  ...item,
                                  image: {
                                    src,
                                    alt: item.image?.alt || item.title,
                                  },
                                }
                              : item,
                          ),
                        })
                      }
                      onChangeAlt={(alt) =>
                        update(pageIndex, {
                          blocks: page.blocks.map((item, i) =>
                            i === blockIndex && item.image
                              ? { ...item, image: { ...item.image, alt } }
                              : item,
                          ),
                        })
                      }
                    />
                  ) : null}
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={block.visible}
                      onChange={(event) =>
                        update(pageIndex, {
                          blocks: page.blocks.map((item, i) =>
                            i === blockIndex
                              ? {
                                  ...item,
                                  visible: event.currentTarget.checked,
                                }
                              : item,
                          ),
                        })
                      }
                    />
                    Show section
                  </label>
                </div>
              ))}
            </div>

            <div className="border-line flex flex-wrap justify-between gap-3 border-t pt-5">
              <ReorderControls
                index={pageIndex}
                total={pages.length}
                itemLabel={`page ${pageIndex + 1}`}
                onMoveUp={() =>
                  onChange(
                    moveArrayItem(pages, pageIndex, pageIndex - 1).map(
                      (item, sortOrder) => ({ ...item, sortOrder }),
                    ),
                  )
                }
                onMoveDown={() =>
                  onChange(
                    moveArrayItem(pages, pageIndex, pageIndex + 1).map(
                      (item, sortOrder) => ({ ...item, sortOrder }),
                    ),
                  )
                }
                onRemove={() => {
                  if (window.confirm(`Delete page "${page.title}"?`))
                    onChange(pages.filter((_, i) => i !== pageIndex));
                }}
              />
              {page.visible ? (
                <a
                  className="text-accent inline-flex min-h-11 items-center text-sm underline"
                  href={`/pages/${page.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open public page
                </a>
              ) : null}
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
