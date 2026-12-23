import { DEFAULT_SKILL_GROUPS } from "@/src/lib/content/sections";

export function StackMarquee({
  content,
}: {
  content: import("@/src/lib/content/schema").SiteContent;
}) {
  const categories = (content.skillGroups ?? DEFAULT_SKILL_GROUPS)
    .filter((group) => group.visible !== false)
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const section = content.sections?.find((item) => item.id === "skills");
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-line border-y"
    >
      <div className="site-container py-12 md:py-16">
        <h2 id="skills-heading" className="mb-5">
          {section?.title ?? "Tools and practice"}
        </h2>
        {section?.subtitle ? (
          <p className="text-muted mb-5">{section.subtitle}</p>
        ) : null}
        <div className="grid gap-6 sm:grid-cols-2">
          {categories.map((category) => (
            <div key={category.title}>
              <h3 className="text-sm font-medium">{category.title}</h3>
              <p className="text-muted mt-2 text-sm leading-relaxed">
                {category.skills.join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
