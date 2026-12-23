import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { SiteContent } from "@/src/lib/content/schema";

export function NotFoundContent({
  copy,
}: {
  copy: SiteContent["systemPages"];
}) {
  return (
    <>
      <main
        id="main-content"
        className="site-container mx-auto flex min-h-[calc(100svh-14rem)] flex-col justify-center py-20 md:py-24"
      >
        <p className="eyebrow">{copy.notFoundEyebrow}</p>
        <h1 className="mt-6 max-w-4xl text-[clamp(2.75rem,5.5vw,5.25rem)] leading-[1.1] font-normal tracking-[-0.07em]">
          {copy.notFoundTitle}
        </h1>
        <p className="text-muted mt-6 max-w-xl text-lg leading-relaxed">
          {copy.notFoundDescription}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={buttonVariants()}>
            {copy.homeButton}
          </Link>
          <Link
            href="/#work"
            className={buttonVariants({ variant: "outline" })}
          >
            {copy.workButton}
          </Link>
        </div>
      </main>
    </>
  );
}
