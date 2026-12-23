import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { Approach } from "@/components/home/approach";
import { Experience } from "@/components/home/experience";
import { StackMarquee } from "@/components/home/stack-marquee";
import { ServicesContact } from "@/components/home/services-contact";
import { Credentials } from "@/components/home/credentials";

import type { SiteContent } from "@/src/lib/content/schema";

import Image from "next/image";
import type { CSSProperties } from "react";
import { getSections } from "@/src/lib/content/sections";

export function PortfolioHome({
  content,
  as: Element = "main",
}: {
  content: SiteContent;
  as?: "main" | "div";
}) {
  const sections = getSections(content);
  const configured = { ...content, sections };
  return (
    <Element id={Element === "main" ? "main-content" : undefined}>
      {sections
        .filter((section) => section.visible)
        .map((section) => {
          const render = {
            hero: <Hero content={configured} />,
            work: <SelectedWork content={configured} />,
            about: (
              <Approach
                bio={content.profile.bio}
                section={section}
                steps={content.approachSteps
                  ?.slice()
                  .sort((a, b) => a.sortOrder - b.sortOrder)}
              />
            ),
            experience: <Experience content={configured} />,
            certifications: (
              <Credentials content={configured} kind="certifications" />
            ),
            achievements: (
              <Credentials content={configured} kind="achievements" />
            ),
            skills: <StackMarquee content={configured} />,
            testimonials: (
              <ServicesContact content={configured} part="testimonials" />
            ),
            services: <ServicesContact content={configured} part="services" />,
            contact: <ServicesContact content={configured} part="contact" />,
          }[section.id];
          return (
            <div
              key={section.id}
              data-section={section.id}
              className="cms-section"
              style={
                {
                  "--section-background": `var(--theme-${section.id === "hero" ? "heroBackground" : section.background})`,
                } as CSSProperties
              }
            >
              {section.image ? (
                <Image
                  className="section-image"
                  src={section.image.src}
                  alt={section.image.alt}
                  width={1200}
                  height={600}
                  style={{
                    objectPosition: `${(section.image.focalX ?? 0.5) * 100}% ${(section.image.focalY ?? 0.5) * 100}%`,
                  }}
                />
              ) : null}
              {render}
            </div>
          );
        })}
    </Element>
  );
}
