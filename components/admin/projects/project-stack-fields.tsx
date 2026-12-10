import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Project } from "@/src/lib/content/schema";

export function ProjectStackFields({
  stack,
  stackError,
  onUpdate,
}: {
  stack: Project["stack"];
  stackError?: string;
  onUpdate: (patch: Partial<Project>) => void;
}) {
  const [newTech, setNewTech] = useState("");
  function handleAddTech() {
    const cleaned = newTech.trim();
    if (!cleaned) return;
    if (!stack.includes(cleaned)) {
      onUpdate({ stack: [...stack, cleaned] });
    }
    setNewTech("");
  }
  return (
    <fieldset className="border-line space-y-4 rounded-lg border p-5">
      <legend className="px-1 text-sm font-medium">Technologies used</legend>

      {stack.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {stack.map((tech, techIndex) => (
            <li
              key={`${tech}-${techIndex}`}
              className="border-line bg-wash inline-flex items-center gap-1.5 rounded-md border py-1 pr-1.5 pl-3 text-sm"
            >
              <span>{tech}</span>
              <button
                type="button"
                aria-label={`Remove ${tech}`}
                onClick={() =>
                  onUpdate({
                    stack: stack.filter((_, idx) => idx !== techIndex),
                  })
                }
                className="text-muted hover:text-ink inline-flex size-6 items-center justify-center rounded"
              >
                <X aria-hidden="true" size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {stackError ? (
        <p className="text-accent text-xs">Error: {stackError}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <label htmlFor="project-new-tech" className="sr-only">
          Add technology
        </label>
        <input
          id="project-new-tech"
          type="text"
          value={newTech}
          placeholder="e.g. Next.js, PostgreSQL, TypeScript"
          onChange={(event) => setNewTech(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              handleAddTech();
            }
          }}
          className="field-control placeholder-muted max-w-xs flex-1 text-sm"
        />
        <Button type="button" variant="outline" onClick={handleAddTech}>
          <Plus aria-hidden="true" size={14} />
          Add tech
        </Button>
      </div>
    </fieldset>
  );
}
