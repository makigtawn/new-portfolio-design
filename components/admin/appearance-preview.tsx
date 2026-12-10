"use client";
import { useEffect, useRef, useState } from "react";
import { siteContentSchema, type SiteContent } from "@/src/lib/content/schema";
import type { Theme } from "@/src/lib/theme/schema";

export function AppearancePreview({
  content,
  mode,
}: {
  content: SiteContent;
  mode: Theme["mode"];
}) {
  const valid = siteContentSchema.safeParse(content).success;
  const frame = useRef<HTMLIFrameElement>(null);
  const [projectSlug, setProjectSlug] = useState("");
  const [width, setWidth] = useState(1280);
  useEffect(() => {
    const send = () =>
      frame.current?.contentWindow?.postMessage(
        { type: "portfolio-preview", content, mode, projectSlug },
        window.location.origin,
      );
    const ready = (event: MessageEvent) => {
      if (
        event.origin === window.location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === "portfolio-preview-ready"
      )
        send();
    };
    window.addEventListener("message", ready);
    send();
    return () => window.removeEventListener("message", ready);
  }, [content, mode, projectSlug]);
  return (
    <section aria-label="Website preview" className="space-y-3">
      <label className="block text-sm">
        Preview page
        <select
          aria-label="Preview page"
          className="field-control mt-2"
          value={projectSlug}
          onChange={(e) => setProjectSlug(e.target.value)}
        >
          <option value="">Homepage</option>
          {content.projects.map((project) => (
            <option key={project.slug} value={project.slug}>
              {project.title}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Preview viewport
        <select
          aria-label="Preview viewport"
          className="field-control mt-2"
          value={width}
          onChange={(event) => setWidth(Number(event.target.value))}
        >
          <option value={1280}>Desktop (1280 px)</option>
          <option value={768}>Tablet (768 px)</option>
          <option value={390}>Mobile (390 px)</option>
        </select>
      </label>
      {!valid ? (
        <p role="status" className="text-danger">
          Preview paused: correct the invalid draft fields to resume live
          updates.
        </p>
      ) : null}

      <div className="border-line overflow-auto rounded-lg border">
        <iframe
          ref={frame}
          title="Website appearance preview"
          src="/admin/appearance-preview"
          style={{ width, height: 760, border: 0 }}
        />
      </div>
    </section>
  );
}
