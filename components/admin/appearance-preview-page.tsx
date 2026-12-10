"use client";
import { useEffect, useState } from "react";
import { siteContentSchema, type SiteContent } from "@/src/lib/content/schema";
import type { Theme } from "@/src/lib/theme/schema";
import { SiteAppearance } from "@/components/layout/site-appearance";
import { SiteHeaderContent } from "@/components/layout/site-header-content";
import { PortfolioHome } from "@/components/home/portfolio-home";
import { CaseStudyPageContent } from "@/components/work/case-study-page-content";
import { ThemeControlsPreview } from "./theme-controls-preview";

export function AppearancePreviewPage() {
  const [preview, setPreview] = useState<{
    content: SiteContent;
    mode: Theme["mode"];
    projectSlug: string;
  } | null>(null);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.source !== window.parent ||
        event.origin !== window.location.origin ||
        event.data?.type !== "portfolio-preview"
      )
        return;
      const parsed = siteContentSchema.safeParse(event.data.content);
      if (
        !parsed.success ||
        !["light", "dark", "system"].includes(event.data.mode)
      )
        return;
      setPreview({
        content: parsed.data,
        mode: event.data.mode,
        projectSlug:
          typeof event.data.projectSlug === "string"
            ? event.data.projectSlug
            : "",
      });
    };
    window.addEventListener("message", receive);
    window.parent.postMessage(
      { type: "portfolio-preview-ready" },
      window.location.origin,
    );
    return () => window.removeEventListener("message", receive);
  }, []);
  if (!preview) return <p role="status">Loading preview…</p>;
  const projectIndex = preview.content.projects.findIndex(
    (project) => project.slug === preview.projectSlug,
  );
  return (
    <div
      onClickCapture={(event) => {
        const link = (event.target as Element).closest("a");
        if (!link) return;
        event.preventDefault();
        const target = new URL(link.href).hash;
        if (target)
          document
            .getElementById(decodeURIComponent(target.slice(1)))
            ?.scrollIntoView();
      }}
    >
      <SiteAppearance theme={preview.content.theme} mode={preview.mode}>
        <SiteHeaderContent content={preview.content} />
        {projectIndex < 0 ? (
          <PortfolioHome content={preview.content} />
        ) : (
          <CaseStudyPageContent
            content={preview.content}
            index={projectIndex}
          />
        )}
        <ThemeControlsPreview />
      </SiteAppearance>
    </div>
  );
}
