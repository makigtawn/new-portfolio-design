import { ArrowUpRight } from "lucide-react";
import type { Project, SiteContent } from "@/src/lib/content/schema";

export function CaseStudyDetails({
  project,
  labels,
}: {
  project: Project;
  labels: SiteContent["labels"];
}) {
  return (
    <div className="border-line mt-16 grid gap-12 border-t pt-12 md:mt-24 md:grid-cols-[minmax(12rem,0.55fr)_1fr] md:gap-14">
      <aside className="space-y-10">
        <div>
          <h2 className="text-muted text-sm font-medium tracking-[0.11em] uppercase">
            {labels.stack}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <li
                key={item}
                className="border-line text-muted rounded border px-2.5 py-1 text-xs"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
        {project.links.length ? (
          <div>
            <h2 className="text-muted text-sm font-medium tracking-[0.11em] uppercase">
              {labels.links}
            </h2>
            <ul className="mt-3 space-y-2">
              {project.links.map((link) => (
                <li key={link.url}>
                  <a
                    className="text-accent inline-flex min-h-11 items-center gap-2 py-1 text-sm hover:underline"
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden="true" size={15} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </aside>
      <div className="space-y-12 md:space-y-16">
        <section aria-labelledby="problem-heading">
          <h2
            id="problem-heading"
            className="text-muted text-sm font-medium tracking-[0.11em] uppercase"
          >
            {labels.problem}
          </h2>
          <p className="mt-4 max-w-3xl text-xl leading-relaxed tracking-tight md:text-2xl">
            {project.problem}
          </p>
        </section>
        <section aria-labelledby="approach-heading">
          <h2
            id="approach-heading"
            className="text-muted text-sm font-medium tracking-[0.11em] uppercase"
          >
            {labels.approach}
          </h2>
          <p className="text-muted mt-4 max-w-3xl leading-relaxed">
            {project.approach}
          </p>
        </section>
        <section aria-labelledby="outcome-heading">
          <h2
            id="outcome-heading"
            className="text-muted text-sm font-medium tracking-[0.11em] uppercase"
          >
            {labels.outcome}
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed">{project.outcome}</p>
          {project.metric ? (
            <p className="border-accent text-muted mt-6 max-w-2xl border-l-2 pl-4 text-sm">
              {project.metric}
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}
