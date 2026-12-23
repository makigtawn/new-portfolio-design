import { ArrowUpRight } from "lucide-react";
import type { SiteContent } from "@/src/lib/content/schema";

export function Credentials({
  content,
  kind,
}: {
  content: SiteContent;
  kind: "certifications" | "achievements";
}) {
  const section = content.sections?.find((item) => item.id === kind);
  const items = content[kind]
    .filter((item) => item.visible)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
  if (!items.length) return null;
  if (!section) return null;

  return (
    <section
      id={kind}
      aria-labelledby={`${kind}-heading`}
      className="section-space site-container"
    >
      <p className="eyebrow">{content.labels[kind]}</p>
      <h2 id={`${kind}-heading`} className="mt-4 text-3xl tracking-tight">
        {section.title}
      </h2>
      <p className="text-muted mt-4 max-w-2xl">{section.subtitle}</p>
      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {items.map((item, index) => (
          <li
            key={`${item.title}-${index}`}
            className="border-line rounded-lg border p-5"
          >
            <h3 className="text-lg font-medium">{item.title}</h3>
            {"issuer" in item ? (
              <>
                <p className="text-muted mt-2 text-sm">
                  {item.issuer} · {item.period}
                </p>
                {item.description ? (
                  <p className="text-muted mt-3 text-sm leading-relaxed">
                    {item.description}
                  </p>
                ) : null}
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent mt-4 inline-flex min-h-11 items-center gap-2 text-sm hover:underline"
                  >
                    {content.labels.links}
                    <ArrowUpRight aria-hidden="true" size={14} />
                  </a>
                ) : null}
              </>
            ) : (
              <>
                {item.year ? <p className="eyebrow mt-2">{item.year}</p> : null}
                <p className="text-muted mt-3 text-sm leading-relaxed">
                  {item.description}
                </p>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
