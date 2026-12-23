import { RevealHeading } from "@/components/layout/reveal-heading";

import { DEFAULT_APPROACH_STEPS } from "@/src/lib/content/sections";

export function Approach({
  bio,
  section,
  steps = DEFAULT_APPROACH_STEPS,
}: {
  bio: string;
  section?: { title: string; subtitle?: string };
  steps?: ReadonlyArray<{
    number: string;
    title: string;
    copy: string;
    visible?: boolean;
  }>;
}) {
  return (
    <section id="about" aria-labelledby="approach-heading" className="bg-wash">
      <div className="section-space site-container">
        <div>
          <RevealHeading id="approach-heading">
            {section?.title ?? "Good software begins with a better question."}
          </RevealHeading>
          <p className="text-muted mt-5 max-w-2xl">
            {section?.subtitle ?? bio}
          </p>
          {section?.subtitle ? (
            <p className="text-muted mt-4 max-w-2xl">{bio}</p>
          ) : null}
        </div>
        <ol className="mt-14 grid gap-8 md:mt-20 md:grid-cols-[1fr_1fr_0.85fr] md:gap-12">
          {steps
            .filter((step) => step.visible !== false)
            .map((step, index) => (
              <li
                key={step.number}
                className={`${index === 1 ? "md:mt-12" : ""} border-line border-t pt-4`}
              >
                <p className="eyebrow">{step.number}</p>
                <h3 className="mt-6 max-w-xs text-xl font-normal tracking-tight">
                  {step.title}
                </h3>
                <p className="text-muted mt-3 max-w-sm text-sm leading-relaxed">
                  {step.copy}
                </p>
              </li>
            ))}
        </ol>
      </div>
    </section>
  );
}
