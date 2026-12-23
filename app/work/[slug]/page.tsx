import type { Metadata } from "next";
import { CaseStudyPageContent } from "@/components/work/case-study-page-content";
import { notFound } from "next/navigation";
import { getPublishedSiteContent } from "@/src/lib/content/load";
import { getPublicSiteUrl } from "@/src/lib/site-url";

type PageProps = { params: Promise<{ slug: string }> };

function isRasterImagePath(src: string): boolean {
  return /\.(png|jpe?g|webp|avif)$/i.test(src);
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPublishedSiteContent();
  const project = content.projects.find(
    (item) => item.slug === slug && item.visible,
  );
  if (!project) return { title: "Project not found" };
  const publicUrl = getPublicSiteUrl();
  const title = project.seo?.title ?? `${project.title} - Case study`;
  const description = project.seo?.description ?? project.summary;
  const preferredImage = project.seo?.ogImage ?? project.cover;
  const socialImage = isRasterImagePath(preferredImage.src)
    ? { url: preferredImage.src, alt: preferredImage.alt }
    : {
        url: content.seo.ogImage.src,
        alt: `${project.title} · ${content.profile.name}`,
      };
  return {
    title,
    description,
    ...(publicUrl
      ? { alternates: { canonical: `/work/${project.slug}` } }
      : {}),
    openGraph: {
      title,
      description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const content = await getPublishedSiteContent();
  const visibleProjects = content.projects
    .filter((project) => project.visible)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const index = visibleProjects.findIndex((project) => project.slug === slug);
  if (index < 0) notFound();
  return <CaseStudyPageContent content={content} index={index} />;
}
