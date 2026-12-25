import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import type { SiteContent, Profile } from "@/src/lib/content/schema";

export function FooterBottom({
  name,
  location,
  timezone,
  className = "mt-10",
}: {
  name: string;
  location: string;
  timezone: string;
  className?: string;
}) {
  return (
    <div
      className={`border-paper/20 text-paper flex flex-wrap items-center justify-between gap-4 border-t pt-4 text-xs ${className}`}
    >
      <p>
        © {new Date().getFullYear()} {name}
      </p>
      <p aria-label="Current location and timezone">
        {location} · {timezone}
      </p>
    </div>
  );
}

export function SiteFooter({
  profile,
  section,
  navigation,
}: {
  profile: Pick<
    Profile,
    "name" | "email" | "socials" | "location" | "timezone"
  >;
  section?: { title: string; subtitle: string };
  navigation?: SiteContent["navigation"];
}) {
  return (
    <footer className="bg-ink text-paper">
      <div className="site-container py-12 md:py-16">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div>
            <p className="eyebrow text-paper">
              {section?.title ?? "Get in touch"}
            </p>
            {section?.subtitle ? (
              <p className="text-paper mt-2">{section.subtitle}</p>
            ) : null}
            <a
              href={`mailto:${profile.email}`}
              className="text-paper mt-2 inline-flex min-h-11 items-center gap-2 text-base transition-colors hover:underline"
            >
              <Mail aria-hidden="true" size={16} />
              {profile.email}
            </a>
          </div>
          <nav
            aria-label="Footer navigation"
            className="text-paper flex flex-wrap items-center gap-x-5 gap-y-1 text-sm"
          >
            {(
              navigation ?? [
                { label: "Work", href: "/#work", visible: true, sortOrder: 0 },
                {
                  label: "About",
                  href: "/#about",
                  visible: true,
                  sortOrder: 1,
                },
              ]
            )
              .filter((item) => item.visible)
              .slice()
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((item, index) => (
                <Link
                  key={index}
                  href={item.href}
                  className="inline-flex min-h-11 items-center py-1.5"
                >
                  {item.label}
                </Link>
              ))}
            {profile.socials.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-paper inline-flex min-h-11 min-w-11 items-center gap-1.5 py-1.5"
              >
                {social.label}
                <ArrowUpRight aria-hidden="true" size={14} />
              </a>
            ))}
          </nav>
        </div>
        <FooterBottom
          name={profile.name}
          location={profile.location}
          timezone={profile.timezone}
        />
      </div>
    </footer>
  );
}
