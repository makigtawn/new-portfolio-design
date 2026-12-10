import { ImageField } from "@/components/admin/image-field";
import { ImageFocalFields } from "@/components/admin/image-focal-fields";
import { Button } from "@/components/ui/button";
import { ReorderControls } from "@/components/ui/reorder-controls";
import { moveArrayItem } from "@/src/lib/admin/content-helpers";
import type { Project } from "@/src/lib/content/schema";

export function ProjectGalleryFields({
  gallery = [],
  onUpdate,
}: {
  gallery: Project["gallery"];
  onUpdate: (patch: Partial<Project>) => void;
}) {
  return (
    <fieldset className="border-line space-y-4 rounded-lg border p-5">
      <legend className="px-1 text-sm font-medium">Project gallery</legend>

      {gallery.map((image, imageIndex) => (
        <div
          key={imageIndex}
          className="border-line grid gap-3 rounded-md border p-3 md:grid-cols-[1fr_1fr_auto]"
        >
          <ImageField
            id={`gallery-image-${imageIndex}`}
            label={`Gallery image ${imageIndex + 1}`}
            src={image.src}
            alt={image.alt}
            onChangeSrc={(src) =>
              onUpdate({
                gallery: gallery.map((entry, i) =>
                  i === imageIndex ? { ...entry, src } : entry,
                ),
              })
            }
            onChangeAlt={(alt) =>
              onUpdate({
                gallery: gallery.map((entry, i) =>
                  i === imageIndex ? { ...entry, alt } : entry,
                ),
              })
            }
          />
          <ImageFocalFields
            image={image}
            label={`Gallery image ${imageIndex + 1}`}
            onChange={(value) =>
              onUpdate({
                gallery: gallery.map((entry, i) =>
                  i === imageIndex ? { ...entry, ...value } : entry,
                ),
              })
            }
          />
          <ReorderControls
            index={imageIndex}
            total={gallery.length}
            itemLabel={`gallery image ${imageIndex + 1}`}
            onMoveUp={() =>
              onUpdate({
                gallery: moveArrayItem(gallery, imageIndex, imageIndex - 1),
              })
            }
            onMoveDown={() =>
              onUpdate({
                gallery: moveArrayItem(gallery, imageIndex, imageIndex + 1),
              })
            }
            onRemove={() =>
              onUpdate({
                gallery: gallery.filter((_, idx) => idx !== imageIndex),
              })
            }
          />
          <input
            aria-label={`Gallery image ${imageIndex + 1} caption`}
            value={image.caption ?? ""}
            onChange={(event) =>
              onUpdate({
                gallery: gallery.map((entry, idx) =>
                  idx === imageIndex
                    ? { ...entry, caption: event.currentTarget.value }
                    : entry,
                ),
              })
            }
            className="field-control text-sm md:col-span-2"
            placeholder="Optional caption"
          />
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          onUpdate({ gallery: [...gallery, { src: "", alt: "" }] })
        }
      >
        Add gallery image
      </Button>
    </fieldset>
  );
}
