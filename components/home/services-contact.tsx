import { ArrowUpRight, Mail } from "lucide-react";
import { RevealHeading } from "@/components/layout/reveal-heading";
import { FooterBottom } from "@/components/layout/site-footer";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/src/lib/utils";
import type { SiteContent } from "@/src/lib/content/schema";

export function ServicesContact({
  content,
  part = "all",
}: {
  content: SiteContent;
  part?: "all" | "services" | "contact" | "testimonials";
}) {
  const servicesSection = content.sections?.find(
    (item) => item.id === "services",
  );
  const contactSection = content.sections?.find(
    (item) => item.id === "contact",
  );
  return (
    <>
      {(part === "all" || part === "testimonials") &&
      content.testimonials?.some((testimonial) => testimonial.visible) ? (
        <section
          className="section-space site-container"
          aria-labelledby="testimonials-heading"
        >
          <p className="eyebrow">{content.labels.testimonials}</p>
          <h2
            id="testimonials-heading"
            className="mt-4 text-3xl tracking-tight"
          >
            {content.sections?.find((section) => section.id === "testimonials")
              ?.title ?? "A few kind words from collaborators."}
          </h2>
          {content.sections?.find((section) => section.id === "testimonials")
            ?.subtitle ? (
            <p className="text-muted mt-4">
              {
                content.sections.find(
                  (section) => section.id === "testimonials",
                )?.subtitle
              }
            </p>
          ) : null}
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {content.testimonials
              .filter((testimonial) => testimonial.visible)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((testimonial) => (
                <figure
                  key={`${testimonial.authorName}-${testimonial.authorCompany}`}
                  className="border-line rounded-lg border p-5"
                >
                  <blockquote className="text-lg leading-relaxed">
                    “{testimonial.quote}”
                  </blockquote>
                  <figcaption className="text-muted mt-5 text-sm">
                    {testimonial.authorName} · {testimonial.authorRole}
                    {testimonial.authorCompany
                      ? `, ${testimonial.authorCompany}`
                      : ""}
                  </figcaption>
                </figure>
              ))}
          </div>
        </section>
      ) : null}
      {part === "all" || part === "services" ? (
        <section
          id="services"
          aria-labelledby="services-heading"
          className="section-space site-container"
        >
          <div>
            <RevealHeading id="services-heading">
              {servicesSection?.title ?? "Useful from first sketch to release."}
            </RevealHeading>
            <p className="text-muted mt-5 max-w-2xl">
              {servicesSection?.subtitle ??
                "Bring a focused problem, a rough idea, or a product that needs a steadier next step."}
            </p>
          </div>
          <ul className="mt-12 md:mt-16">
            {content.services
              .filter((service) => service.visible)
              .slice()
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((service, index) => (
                <li
                  key={service.title}
                  className="border-line grid gap-2 border-t py-6 md:grid-cols-[4rem_0.8fr_1.2fr] md:items-start md:gap-6"
                >
                  <span className="eyebrow">0{index + 1}</span>
                  <h3 className="text-lg font-normal tracking-tight">
                    {service.title}
                  </h3>
                  <p className="text-muted max-w-xl text-sm leading-relaxed">
                    {service.description}
                  </p>
                </li>
              ))}
          </ul>
          <div className="border-accent mt-12 flex flex-col gap-4 border-l-2 pl-5 md:ml-[calc(4rem+1.5rem)] md:max-w-2xl">
            <p className="eyebrow">{content.labels.availability}</p>
            <p>{content.profile.availability}.</p>
            <p className="text-muted text-sm">
              {content.labels.locationPrefix} {content.profile.location};{" "}
              {content.labels.locationSuffix}
            </p>
          </div>
        </section>
      ) : null}
      {part === "all" || part === "contact" ? (
        <footer id="contact" className="bg-ink text-paper scroll-mt-20">
          <div className="site-container py-16 md:py-24">
            <div className="grid gap-10 md:grid-cols-[1fr_15rem] md:items-end">
              <div>
                <h2 className="max-w-3xl text-4xl leading-tight font-normal tracking-[-0.07em] md:text-6xl">
                  {contactSection?.title ?? "Have something useful to make?"}
                </h2>
                <p className="text-paper mt-5 max-w-xl">
                  {contactSection?.subtitle ??
                    "Tell me what you are working through. A few clear details are a good place to begin."}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    className={cn(
                      buttonVariants(),
                      "border-paper bg-accent text-accent-foreground hover:border-paper hover:bg-paper hover:text-ink",
                    )}
                    href={`mailto:${content.profile.email}`}
                  >
                    <Mail aria-hidden="true" size={16} />
                    {content.profile.email}
                  </a>
                </div>
              </div>
              <nav
                aria-label="Social"
                className="text-paper flex flex-col items-start text-sm"
              >
                {content.profile.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-paper inline-flex min-h-11 min-w-11 items-center gap-2 py-1.5 transition-colors"
                  >
                    {social.label}
                    <ArrowUpRight aria-hidden="true" size={14} />
                  </a>
                ))}
              </nav>
            </div>
            <a
              href="#top"
              className="text-paper mt-8 inline-flex min-h-11 items-center py-1.5 text-sm transition-colors hover:underline"
            >
              {content.labels.backToTop}
            </a>
            <FooterBottom
              name={content.profile.name}
              location={content.profile.location}
              timezone={content.profile.timezone}
              className="mt-16"
            />
          </div>
        </footer>
      ) : null}
    </>
  );
}
