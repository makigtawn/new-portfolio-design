import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
// Next.js also renders this shared boundary when prerendering /_global-error.
// Error UI must not query the database it may be reporting as unavailable.
export function NotFoundContent() {
  return (
    <>
      <main
        id="main-content"
        className="site-container mx-auto flex min-h-[calc(100svh-14rem)] flex-col justify-center py-20 md:py-24"
      >
        <p className="eyebrow">404 / Page not found</p>
        <h1 className="mt-6 max-w-4xl text-[clamp(2.75rem,5.5vw,5.25rem)] leading-[1.1] font-normal tracking-[-0.07em]">
          This page took a different turn.
        </h1>
        <p className="text-muted mt-6 max-w-xl text-lg leading-relaxed">
          The link may have moved or no longer exists. Return home or explore
          selected work.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={buttonVariants()}>
            Back home
          </Link>
          <Link
            href="/#work"
            className={buttonVariants({ variant: "outline" })}
          >
            Selected work
          </Link>
        </div>
      </main>
    </>
  );
}
