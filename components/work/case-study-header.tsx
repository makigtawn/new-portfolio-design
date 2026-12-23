import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Project, SiteContent } from "@/src/lib/content/schema";

export function CaseStudyHeader({
  project,
  labels,
}: {
  project: Project;
  labels: SiteContent["labels"];
}) {
  return (
    <div className="pt-10 md:pt-16">
      <Link
        href="/#work"
        className="text-muted hover:text-accent inline-flex min-h-11 items-center gap-2 py-2 text-sm transition-colors"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        {labels.backToWork}
      </Link>
      <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-[1fr_17rem] md:items-end">
        <div>
          <p className="eyebrow">
            {labels.caseStudy} <span aria-hidden="true">·</span> {project.year}
          </p>
          <h1 className="mt-5 max-w-4xl text-[clamp(2.75rem,5.5vw,5.25rem)] leading-[1.1] font-normal tracking-[-0.07em]">
            {project.title}
          </h1>
        </div>
        <p className="text-muted max-w-sm">{project.summary}</p>
      </div>
      <div className="site-media border-line bg-wash mt-12 overflow-hidden rounded-md border md:mt-16">
        <Image
          src={project.cover.src}
          style={{
            objectPosition: `${(project.cover.focalX ?? 0.5) * 100}% ${(project.cover.focalY ?? 0.5) * 100}%`,
          }}
          alt={project.cover.alt}
          width={1200}
          height={900}
          priority
          sizes="(max-width: 767px) 100vw, 75rem"
          className="h-auto w-full"
        />
      </div>
      <p className="text-muted mt-5 text-sm">{project.role}</p>
      {project.gallery?.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {project.gallery.map((image) => (
            <figure className="site-media" key={`${image.src}-${image.alt}`}>
              <Image
                src={image.src}
                style={{
                  objectPosition: `${(image.focalX ?? 0.5) * 100}% ${(image.focalY ?? 0.5) * 100}%`,
                }}
                alt={image.alt}
                width={1200}
                height={900}
                className="border-line h-auto w-full rounded-md border"
              />
              {image.caption ? (
                <figcaption className="text-muted mt-2 text-sm">
                  {image.caption}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      ) : null}
    </div>
  );
}
