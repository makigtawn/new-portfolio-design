import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Project, SiteContent } from "@/src/lib/content/schema";

export function CaseStudyNavigation({
  previous,
  next,
  labels,
}: {
  previous: Project;
  next: Project;
  labels: SiteContent["labels"];
}) {
  return (
    <nav
      aria-label="Other case studies"
      className="border-line mt-20 grid gap-4 border-t pt-6 md:mt-28 md:grid-cols-2"
    >
      <Link
        href={`/work/${previous.slug}`}
        className="group border-line hover:bg-wash rounded-md border p-5 transition-colors"
      >
        <span className="eyebrow inline-flex items-center gap-2">
          <ArrowLeft aria-hidden="true" size={14} />
          {labels.previous}
        </span>
        <span className="group-hover:text-accent mt-3 block text-lg transition-colors">
          {previous.title}
        </span>
      </Link>
      <Link
        href={`/work/${next.slug}`}
        className="group border-line hover:bg-wash rounded-md border p-5 text-left transition-colors md:text-right"
      >
        <span className="eyebrow inline-flex items-center gap-2">
          {labels.next}
          <ArrowRight aria-hidden="true" size={14} />
        </span>
        <span className="group-hover:text-accent mt-3 block text-lg transition-colors">
          {next.title}
        </span>
      </Link>
    </nav>
  );
}
