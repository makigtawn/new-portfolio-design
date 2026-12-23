import {
  projectSchema,
  siteContentSchema,
  type Project,
  type SiteContent,
} from "@/src/lib/content/schema";
import { slugFromTitle } from "@/src/lib/content/slug";

export type AdminSectionId =
  | "projects"
  | "pages"
  | "experience"
  | "services"
  | "profile"
  | "settings"
  | "theme";

export const ADMIN_SECTIONS: ReadonlyArray<{
  id: AdminSectionId;
  label: string;
  description: string;
}> = [
  {
    id: "projects",
    label: "Projects",
    description:
      "Manage case studies, cover images, tech stack tags, links, and homepage visibility.",
  },
  {
    id: "pages",
    label: "Pages",
    description:
      "Create and arrange reusable public pages without adding route files.",
  },
  {
    id: "experience",
    label: "Experience",
    description:
      "Update work experience roles and optional education entries shown on your site.",
  },
  {
    id: "services",
    label: "Services",
    description: "Edit the ways clients or teams can work with you.",
  },
  {
    id: "profile",
    label: "Profile",
    description:
      "Manage your identity, bio, contact links, photo, resume, and homepage hero copy.",
  },
  {
    id: "settings",
    label: "Settings",
    description:
      "Configure SEO metadata, social preview image, and advanced JSON inspection.",
  },
  {
    id: "theme",
    label: "Appearance",
    description:
      "Customize colors, typography, layout, components and media; preview and publish your changes.",
  },
];

export type ValidationIssue = {
  section: AdminSectionId;
  path: string;
  label: string;
  message: string;
};

export type ValidationSummary =
  | {
      success: true;
      data: SiteContent;
      issues: [];
      byPath: Record<string, string>;
      countsBySection: Record<AdminSectionId, number>;
    }
  | {
      success: false;
      issues: ValidationIssue[];
      byPath: Record<string, string>;
      countsBySection: Record<AdminSectionId, number>;
    };

export type ExperienceItem = SiteContent["experience"][number];
export type EducationItem = NonNullable<SiteContent["education"]>[number];
export type ServiceItem = SiteContent["services"][number];
export type CertificationItem = SiteContent["certifications"][number];
export type AchievementItem = SiteContent["achievements"][number];

const FIELD_LABELS: Record<string, string> = {
  profile: "Profile",
  hero: "Hero",
  projects: "Projects",
  pages: "Pages",
  experience: "Experience",
  education: "Education",
  services: "Services",
  seo: "Settings",
  name: "Name",
  role: "Role",
  bio: "Bio",
  location: "Location",
  availability: "Availability",
  email: "Email",
  socials: "Social links",
  photo: "Profile photo",
  resume: "Resume",
  headline: "Headline",
  subline: "Subline",
  primaryCta: "Primary CTA",
  secondaryCta: "Secondary CTA",
  label: "Label",
  href: "Target URL or path",
  url: "URL",
  src: "Image path",
  alt: "Alt text",
  slug: "URL slug",
  title: "Title",
  summary: "Summary",
  stack: "Technologies",
  year: "Year",
  problem: "Problem",
  approach: "Approach",
  outcome: "Outcome",
  metric: "Metric",
  cover: "Cover image",
  links: "Links",
  featured: "Featured on homepage",
  company: "Company",
  period: "Period",
  highlights: "Highlights",
  institution: "Institution",
  program: "Program",
  description: "Description",
  siteTitle: "Site title",
  ogImage: "Social preview image",
};

export function mapPathToSection(
  path: ReadonlyArray<PropertyKey>,
): AdminSectionId {
  const root = String(path[0] ?? "");
  if (root === "projects") return "projects";
  if (root === "pages") return "pages";
  if (
    root === "experience" ||
    root === "education" ||
    root === "certifications" ||
    root === "achievements"
  )
    return "experience";
  if (root === "services") return "services";
  if (root === "profile" || root === "hero") return "profile";
  if (root === "seo" || root === "_comment") return "settings";
  if (root === "theme") return "theme";
  return "settings";
}

export function formatIssueLabel(path: ReadonlyArray<PropertyKey>): string {
  if (path.length === 0) return "Site content";
  return path
    .map((segment) => {
      if (typeof segment === "number") return `Item ${segment + 1}`;
      const key = String(segment);
      return FIELD_LABELS[key] ?? key;
    })
    .join(" → ");
}

export function normalizeSiteContentForSave(content: SiteContent): SiteContent {
  const normalizedEducation = (content.education ?? []).map((entry) => {
    const cleanedHighlights = (entry.highlights ?? [])
      .map((item) => item.trim())
      .filter(Boolean);
    return cleanedHighlights.length > 0
      ? { ...entry, highlights: cleanedHighlights }
      : {
          institution: entry.institution,
          program: entry.program,
          period: entry.period,
          visible: entry.visible,
          sortOrder: entry.sortOrder,
        };
  });

  const normalizedProjects = content.projects.map((project) => {
    const trimmedMetric = project.metric?.trim();
    if (!trimmedMetric) {
      const rest = { ...project };
      delete rest.metric;
      return { ...rest, gallery: project.gallery ?? [] };
    }
    return {
      ...project,
      metric: trimmedMetric,
      gallery: project.gallery ?? [],
    };
  });

  const normalizedProfile = (() => {
    if (!content.profile.resume) return content.profile;
    const hasValues =
      content.profile.resume.label.trim().length > 0 ||
      content.profile.resume.href.trim().length > 0;
    if (hasValues) return content.profile;
    const rest = { ...content.profile };
    delete rest.resume;
    return rest;
  })();

  const base: SiteContent = {
    ...content,
    ...(content._comment?.trim() ? { _comment: content._comment.trim() } : {}),
    profile: normalizedProfile,
    hero: content.hero,
    projects: normalizedProjects,
    experience: content.experience,
    ...(normalizedEducation.length > 0
      ? { education: normalizedEducation }
      : {}),
    services: content.services,
    seo: content.seo,
    certifications: content.certifications,
    achievements: content.achievements,
    labels: content.labels,
    systemPages: content.systemPages,
  };

  if (!content._comment?.trim()) delete base._comment;
  if (!normalizedEducation.length) delete base.education;
  return base;
}

function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) => {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      return Object.fromEntries(
        Object.entries(item).sort(([a], [b]) => a.localeCompare(b)),
      );
    }
    return item;
  });
}

export function areSiteContentsEqual(a: SiteContent, b: SiteContent): boolean {
  return (
    canonicalJson(normalizeSiteContentForSave(a)) ===
    canonicalJson(normalizeSiteContentForSave(b))
  );
}

export function validateSiteContentWithSections(
  content: SiteContent,
): ValidationSummary {
  const normalized = normalizeSiteContentForSave(content);
  const countsBySection: Record<AdminSectionId, number> = {
    projects: 0,
    pages: 0,
    experience: 0,
    services: 0,
    profile: 0,
    settings: 0,
    theme: 0,
  };

  const parsed = siteContentSchema.safeParse(normalized);
  if (parsed.success) {
    return {
      success: true,
      data: parsed.data,
      issues: [],
      byPath: {},
      countsBySection,
    };
  }

  const byPath: Record<string, string> = {};
  const issues: ValidationIssue[] = parsed.error.issues.map((issue) => {
    const path = issue.path.map(String).join(".");
    const section = mapPathToSection(issue.path);
    countsBySection[section] += 1;
    if (path && !byPath[path]) {
      byPath[path] = issue.message;
    }
    return {
      section,
      path,
      label: formatIssueLabel(issue.path),
      message: issue.message,
    };
  });

  return {
    success: false,
    issues,
    byPath,
    countsBySection,
  };
}

export function validateSingleProject(
  project: Project,
  allProjects: Project[],
  currentIndex: number,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const parsed = projectSchema.safeParse(project);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path.map(String).join(".");
      if (key && !errors[key]) errors[key] = issue.message;
    }
  }
  const duplicate = allProjects.some(
    (other, index) => index !== currentIndex && other.slug === project.slug,
  );
  if (duplicate) {
    errors.slug = "Another project already uses this slug.";
  }
  return errors;
}

export function moveArrayItem<T>(
  items: readonly T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }
  const copy = [...items];
  const [moved] = copy.splice(fromIndex, 1);
  if (moved !== undefined) {
    copy.splice(toIndex, 0, moved);
  }
  return copy;
}

export function createUniqueProjectSlug(
  title: string,
  existingSlugs: ReadonlyArray<string>,
): string {
  const base = slugFromTitle(title) || "new-project";
  const taken = new Set(existingSlugs);
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function createNewProject(
  existingSlugs: ReadonlyArray<string>,
): Project {
  const currentYear = String(new Date().getFullYear());
  return {
    slug: createUniqueProjectSlug("new-project", existingSlugs),
    title: "",
    summary: "",
    role: "",
    stack: ["TypeScript"],
    year: currentYear,
    problem: "",
    approach: "",
    outcome: "",
    cover: {
      src: "/work/clinic-queue.svg",
      alt: "",
    },
    gallery: [],
    links: [],
    featured: true,
    visible: true,
    sortOrder: 0,
  };
}

export function createNewExperience(): ExperienceItem {
  return {
    company: "",
    role: "",
    period: "",
    highlights: [""],
    visible: true,
    sortOrder: 0,
  };
}

export function createNewEducation(): EducationItem {
  return {
    institution: "",
    program: "",
    period: "",
    visible: true,
    sortOrder: 0,
  };
}

export function createNewService(): ServiceItem {
  return {
    title: "",
    description: "",
    visible: true,
    sortOrder: 0,
  };
}

export function createNewCertification(): CertificationItem {
  return {
    title: "",
    issuer: "",
    period: "",
    visible: true,
    sortOrder: 0,
  };
}

export function createNewAchievement(): AchievementItem {
  return {
    title: "",
    description: "",
    visible: true,
    sortOrder: 0,
  };
}

export type PlaceholderFinding = {
  section: AdminSectionId;
  detail: string;
};

export function findPlaceholderFindings(
  content: SiteContent,
): PlaceholderFinding[] {
  const findings: PlaceholderFinding[] = [];
  if (content._comment) {
    findings.push({
      section: "settings",
      detail: "Placeholder notice (_comment) is still present in site.json.",
    });
  }
  const marker = /placeholder|evaluation pending|example\.com|example\.dev/i;
  content.projects.forEach((project, index) => {
    const hasMarker =
      marker.test(project.metric ?? "") ||
      project.links.some(
        (link) => marker.test(link.label) || marker.test(link.url),
      );
    if (hasMarker) {
      findings.push({
        section: "projects",
        detail: `${project.title || `Project ${index + 1}`} still contains placeholder metrics or links.`,
      });
    }
  });
  if (
    marker.test(content.profile.email) ||
    content.profile.socials.some((social) => marker.test(social.url))
  ) {
    findings.push({
      section: "profile",
      detail: "Profile contact email or social URLs contain placeholder text.",
    });
  }
  return findings;
}
