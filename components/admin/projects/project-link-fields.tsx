import { Plus, Trash2 } from "lucide-react";
import { TextField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import type { Project } from "@/src/lib/content/schema";

export function ProjectLinkFields({
  links,
  errorsByPath,
  errPrefix,
  onUpdate,
}: {
  links: Project["links"];
  errorsByPath: Record<string, string>;
  errPrefix: string;
  onUpdate: (patch: Partial<Project>) => void;
}) {
  return (
    <fieldset className="border-line space-y-4 rounded-lg border p-5">
      <legend className="px-1 text-sm font-medium">
        GitHub &amp; live demo links
      </legend>

      {links.length > 0 ? (
        <div className="space-y-3">
          {links.map((link, linkIndex) => (
            <div
              key={linkIndex}
              className="border-line bg-wash/35 grid gap-3 rounded-md border p-3.5 sm:grid-cols-[12rem_1fr_auto] sm:items-start"
            >
              <TextField
                id={`project-link-label-${linkIndex}`}
                label="Label"
                type="text"
                value={link.label}
                placeholder="GitHub repository"
                error={errorsByPath[`${errPrefix}.links.${linkIndex}.label`]}
                onChange={(event) => {
                  const label = event.currentTarget.value;
                  onUpdate({
                    links: links.map((item, idx) =>
                      idx === linkIndex ? { ...item, label } : item,
                    ),
                  });
                }}
              />
              <TextField
                id={`project-link-url-${linkIndex}`}
                label="URL"
                type="url"
                value={link.url}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="https://github.com/..."
                error={errorsByPath[`${errPrefix}.links.${linkIndex}.url`]}
                onChange={(event) => {
                  const url = event.currentTarget.value;
                  onUpdate({
                    links: links.map((item, idx) =>
                      idx === linkIndex ? { ...item, url } : item,
                    ),
                  });
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Remove link ${link.label || linkIndex + 1}`}
                onClick={() =>
                  onUpdate({
                    links: links.filter((_, idx) => idx !== linkIndex),
                  })
                }
                className="text-muted hover:text-ink sm:mt-6"
              >
                <Trash2 aria-hidden="true" size={14} />
                Remove
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted text-xs">No external links attached yet.</p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onUpdate({
              links: [
                ...links,
                { label: "GitHub repository", url: "https://github.com/" },
              ],
            })
          }
        >
          <Plus aria-hidden="true" size={14} />
          Add GitHub link
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onUpdate({
              links: [...links, { label: "Live demo", url: "https://" }],
            })
          }
        >
          <Plus aria-hidden="true" size={14} />
          Add live demo link
        </Button>
      </div>
    </fieldset>
  );
}
