import Link from "next/link";
import { CaseStudyHeader } from "./case-study-header";
import { CaseStudyDetails } from "./case-study-details";
import { CaseStudyNavigation } from "./case-study-navigation";
import { buttonVariants } from "@/components/ui/button";
import { SiteFooter } from "@/components/layout/site-footer";
import { cn } from "@/src/lib/utils";
import type { SiteContent } from "@/src/lib/content/schema";
export function CaseStudyPageContent({
  content,
  index,
}: {
  content: SiteContent;
  index: number;
}) {
  const project = content.projects[index];
  const hasAdjacentProjects = content.projects.length > 1;
  const previous =
    content.projects[
      (index - 1 + content.projects.length) % content.projects.length
    ];
  const next = content.projects[(index + 1) % content.projects.length];

  return (
    <>
      <main id="main-content" className="site-container pb-24">
        <CaseStudyHeader project={project} />
        <CaseStudyDetails project={project} />
        {hasAdjacentProjects ? (
          <CaseStudyNavigation previous={previous} next={next} />
        ) : null}
        <div className="mt-12">
          <Link
            href="/#contact"
            className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
          >
            Discuss a similar project
          </Link>
        </div>
      </main>
      <SiteFooter
        profile={content.profile}
        navigation={content.navigation}
        section={content.sections?.find((item) => item.id === "contact")}
      />
    </>
  );
}
