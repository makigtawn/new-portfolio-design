import Link from "next/link";
import { CaseStudyHeader } from "./case-study-header";
import { CaseStudyDetails } from "./case-study-details";
import { CaseStudyNavigation } from "./case-study-navigation";
import { buttonVariants } from "@/components/ui/button";
import { SiteFooter } from "@/components/layout/site-footer";
import { cn } from "@/src/lib/utils";
import type { SiteContent } from "@/src/lib/content/schema";
import { getNavigation } from "@/src/lib/content/sections";
export function CaseStudyPageContent({
  content,
  index,
}: {
  content: SiteContent;
  index: number;
}) {
  const projects = content.projects
    .filter((item) => item.visible)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const project = projects[index];
  const hasAdjacentProjects = projects.length > 1;
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <main id="main-content" className="site-container pb-24">
        <CaseStudyHeader project={project} labels={content.labels} />
        <CaseStudyDetails project={project} labels={content.labels} />
        {hasAdjacentProjects ? (
          <CaseStudyNavigation
            previous={previous}
            next={next}
            labels={content.labels}
          />
        ) : null}
        <div className="mt-12">
          <Link
            href="/#contact"
            className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
          >
            {content.labels.discussProject}
          </Link>
        </div>
      </main>
      <SiteFooter
        profile={content.profile}
        navigation={getNavigation(content)}
        section={content.sections?.find((item) => item.id === "contact")}
      />
    </>
  );
}
