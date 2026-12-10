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
  const project = content.projects.find((item) => item.slug === slug);
  if (!project) return { title: "Project not found" };
  const publicUrl = getPublicSiteUrl();
  const socialImage = isRasterImagePath(project.cover.src)
    ? { url: project.cover.src, alt: project.cover.alt }
    : {
        url: content.seo.ogImage.src,
        alt: `${project.title} · ${content.profile.name}`,
      };
  return {
    title: `${project.title} - Case study`,
    description: project.summary,
    ...(publicUrl
      ? { alternates: { canonical: `/work/${project.slug}` } }
      : {}),
    openGraph: {
      title: `${project.title} - Case study`,
      description: project.summary,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} - Case study`,
      description: project.summary,
      images: [socialImage],
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const content = await getPublishedSiteContent();
  const index = content.projects.findIndex((project) => project.slug === slug);
  if (index < 0) notFound();
  return <CaseStudyPageContent content={content} index={index} />;
}
