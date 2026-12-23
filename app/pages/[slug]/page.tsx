import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { buttonVariants } from "@/components/ui/button";
import { getPublishedSiteContent } from "@/src/lib/content/load";
import { SiteFooter } from "@/components/layout/site-footer";
import { getNavigation, getSections } from "@/src/lib/content/sections";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPublishedSiteContent();
  const page = content.pages.find((item) => item.slug === slug && item.visible);
  if (!page) return { title: "Page not found" };
  const title = page.seo.title ?? page.title;
  const description = page.seo.description ?? page.description;
  const image = page.seo.ogImage ?? content.seo.ogImage;
  const socialImage = { url: image.src, alt: image.alt };
  return {
    title,
    description,
    alternates: { canonical: `/pages/${page.slug}` },
    openGraph: { title, description, images: [socialImage] },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}

export default async function CustomPage({ params }: PageProps) {
  const { slug } = await params;
  const content = await getPublishedSiteContent();
  const page = content.pages.find((item) => item.slug === slug && item.visible);
  if (!page) notFound();
  return (
    <main id="main-content">
      <header className="site-container py-20 md:py-28">
        <p className="eyebrow">{content.profile.name}</p>
        <h1 className="mt-5 max-w-4xl text-5xl tracking-[-0.06em] md:text-7xl">
          {page.title}
        </h1>
        <p className="text-muted mt-6 max-w-2xl text-lg leading-relaxed">
          {page.description}
        </p>
      </header>
      {page.blocks
        .filter((block) => block.visible)
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((block) => (
          <section
            key={block.id}
            className={
              block.background === "surface" ? "bg-surface" : undefined
            }
          >
            <div
              className={`site-container section-space ${
                block.layout === "split"
                  ? "grid items-center gap-10 md:grid-cols-2"
                  : block.layout === "callout"
                    ? "max-w-4xl text-center"
                    : "max-w-4xl"
              }`}
            >
              <div>
                <h2 className="text-3xl tracking-tight md:text-5xl">
                  {block.title}
                </h2>
                <div className="text-muted mt-5 space-y-4 leading-relaxed whitespace-pre-line">
                  {block.body}
                </div>
                {block.cta ? (
                  <Link
                    className={`${buttonVariants()} mt-7`}
                    href={block.cta.href}
                  >
                    {block.cta.label}
                  </Link>
                ) : null}
              </div>
              {block.layout === "split" && block.image ? (
                <Image
                  src={block.image.src}
                  alt={block.image.alt}
                  width={900}
                  height={700}
                  className="border-line w-full rounded-lg border object-cover"
                />
              ) : null}
            </div>
          </section>
        ))}
      <SiteFooter
        profile={content.profile}
        section={getSections(content).find(
          (section) => section.id === "contact",
        )}
        navigation={getNavigation(content)}
      />
    </main>
  );
}
