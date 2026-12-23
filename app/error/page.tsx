import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { SiteFooter } from "@/components/layout/site-footer";
import { getPublishedSiteContent } from "@/src/lib/content/load";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  return {
    title: content.systemPages.errorEyebrow,
    robots: { index: false, follow: false },
  };
}

export default async function ErrorPage() {
  const content = await getPublishedSiteContent();

  return (
    <>
      <main
        id="main-content"
        className="mx-auto flex min-h-[calc(100svh-14rem)] w-[min(calc(100%-2.5rem),75rem)] flex-col justify-center py-20 md:w-[min(calc(100%-5rem),75rem)] md:py-24"
      >
        <p className="eyebrow">{content.systemPages.errorEyebrow}</p>
        <h1 className="mt-6 max-w-4xl text-[clamp(2.75rem,5.5vw,5.25rem)] leading-[1.1] font-normal tracking-[-0.07em]">
          {content.systemPages.errorTitle}
        </h1>
        <p className="text-muted mt-6 max-w-xl text-lg leading-relaxed">
          {content.systemPages.errorDescription}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={buttonVariants()}>
            {content.systemPages.homeButton}
          </Link>
          <Link
            href="/#work"
            className={buttonVariants({ variant: "outline" })}
          >
            {content.systemPages.workButton}
          </Link>
        </div>
      </main>
      <SiteFooter
        profile={content.profile}
      />
    </>
  );
}
