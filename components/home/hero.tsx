import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { SiteContent } from "@/src/lib/content/schema";

export function Hero({ content }: { content: SiteContent }) {
  const image = content.hero.image ?? content.profile.photo;
  const lines = content.hero.headline.split("\n").filter(Boolean);

  return (
    <section
      aria-labelledby="hero-title"
      className="hero-section site-container mx-auto grid min-h-[calc(100svh-5rem)] items-center gap-12 py-20 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-16 md:py-28"
    >
      <div className="max-w-[59rem]">
        <p className="eyebrow animate-[hero-follow_650ms_cubic-bezier(0.22,1,0.36,1)_90ms_both] motion-reduce:animate-none">
          {content.profile.role} <span aria-hidden="true">·</span>{" "}
          {content.profile.location}
        </p>
        <h1
          id="hero-title"
          className="mt-8 text-[clamp(2.75rem,5.5vw,5.25rem)] leading-[1.1] font-normal tracking-[-0.07em]"
        >
          {lines.map((line, index) => (
            <span
              className={`hero-line ${index === 1 ? "[&>span]:[animation-delay:90ms]" : ""}`}
              key={`${index}-${line}`}
            >
              <span className="block animate-[hero-rise_650ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none">
                {line}
                {index < lines.length - 1 ? " " : null}
              </span>
            </span>
          ))}
        </h1>
        <p className="text-muted mt-8 max-w-[43rem] animate-[hero-follow_650ms_cubic-bezier(0.22,1,0.36,1)_240ms_both] text-lg leading-relaxed motion-reduce:animate-none md:text-xl">
          {content.hero.subline}
        </p>
        <div className="mt-8 flex animate-[hero-follow_650ms_cubic-bezier(0.22,1,0.36,1)_340ms_both] flex-wrap items-center gap-3 motion-reduce:animate-none">
          <Link
            className={buttonVariants()}
            href={content.hero.primaryCta.href}
          >
            {content.hero.primaryCta.label}
            {/* <ArrowDownRight aria-hidden="true" size={17} /> */}
          </Link>
          <Link
            className={buttonVariants({ variant: "outline" })}
            href={content.hero.secondaryCta.href}
          >
            {content.hero.secondaryCta.label}
          </Link>
          {content.profile.resume ? (
            <a
              className={buttonVariants({ variant: "ghost" })}
              href={content.profile.resume.href}
              target="_blank"
              rel="noreferrer"
            >
              {content.profile.resume.label}
            </a>
          ) : null}
        </div>
      </div>
      <aside className="hero-image flex animate-[hero-follow_650ms_cubic-bezier(0.22,1,0.36,1)_420ms_both] items-center gap-4 motion-reduce:animate-none md:block md:-translate-y-30 md:self-end md:pb-2">
        <Image
          src={image.src}
          alt={image.alt}
          style={{
            objectPosition: `${(image.focalX ?? 0.5) * 100}% ${(image.focalY ?? 0.5) * 100}%`,
          }}
          width={144}
          height={144}
          sizes="(max-width: 767px) 5rem, 9rem"
          priority
          className="border-line size-20 rounded-full border object-cover md:size-60"
        />
        <div className="max-w-56 md:mt-5">
          <p className="eyebrow mt-3">{content.profile.availability}</p>
        </div>
      </aside>
    </section>
  );
}
