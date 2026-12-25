import type { SiteContent } from "./schema";

export const DEFAULT_SECTIONS = [
  {
    id: "hero",
    title: "Introduction",
    subtitle: "Your homepage introduction",
    sortOrder: -1,
  },
  {
    id: "work",
    title: "Small details. Useful outcomes.",
    subtitle: "Selected projects and case studies.",
    sortOrder: 0,
  },
  {
    id: "about",
    title: "Good software begins with a better question.",
    subtitle: "How I approach the work.",
    sortOrder: 1,
  },
  {
    id: "experience",
    title: "Learning by making.",
    subtitle: "A short view of the work and practice behind these projects.",
    sortOrder: 1.5,
  },
  {
    id: "certifications",
    title: "Certifications",
    subtitle: "Credentials and continuing learning.",
    sortOrder: 1.75,
  },
  {
    id: "achievements",
    title: "Achievements",
    subtitle: "Selected milestones and recognition.",
    sortOrder: 1.875,
  },
  {
    id: "skills",
    title: "Tools and practice",
    subtitle: "Tools I use to build and learn.",
    sortOrder: 2,
  },
  {
    id: "testimonials",
    title: "A few kind words from collaborators.",
    subtitle: "Shared with permission.",
    sortOrder: 2.5,
  },
  {
    id: "services",
    title: "Useful from first sketch to release.",
    subtitle: "Bring a focused problem or a rough idea.",
    sortOrder: 3,
  },
  {
    id: "contact",
    title: "Have something useful to make?",
    subtitle: "Tell me what you are working through.",
    sortOrder: 4,
  },
] as const;

export function getSections(content: SiteContent) {
  return DEFAULT_SECTIONS.map((fallback) => ({
    ...fallback,
    visible: true,
    background:
      fallback.id === "about" ? ("surface" as const) : ("background" as const),
    ...content.sections?.find((section) => section.id === fallback.id),
  }))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((section, index) => ({ ...section, sortOrder: index }));
}
export function getNavigation(content: SiteContent) {
  const configured = content.navigation ?? [
    { label: "Work", href: "/#work", visible: true, sortOrder: 0 },
    { label: "About", href: "/#about", visible: true, sortOrder: 1 },
    { label: "Skills", href: "/#skills", visible: true, sortOrder: 2 },
    { label: "Services", href: "/#services", visible: true, sortOrder: 3 },
    { label: "Contact", href: "/#contact", visible: true, sortOrder: 4 },
  ];
  const requiredSectionLinks = [
    { label: "Work", href: "/#work" },
    { label: "About", href: "/#about" },
    { label: "Skills", href: "/#skills" },
    { label: "Services", href: "/#services" },
    { label: "Contact", href: "/#contact" },
  ];
  const navigation = [...configured];
  for (const item of requiredSectionLinks) {
    if (
      !navigation.some((configuredItem) => configuredItem.href === item.href)
    ) {
      navigation.push({
        ...item,
        visible: true,
        sortOrder: navigation.length,
      });
    }
  }
  const pageLinks = content.pages
    .filter((page) => page.visible && page.includeInNavigation)
    .map((page, index) => ({
      label: page.title,
      href: `/pages/${page.slug}`,
      visible: true,
      sortOrder: navigation.length + index,
    }));
  return [...navigation, ...pageLinks];
}

export const DEFAULT_APPROACH_STEPS = [
  {
    number: "01",
    title: "Listen for the real problem",
    copy: "Understand the people, constraints, and workarounds behind the request.",
    visible: true,
    sortOrder: 0,
  },
  {
    number: "02",
    title: "Make the path clear",
    copy: "Shape a small, testable plan around the outcome that matters most.",
    visible: true,
    sortOrder: 1,
  },
  {
    number: "03",
    title: "Build, learn, refine",
    copy: "Ship useful increments, check the details, and leave the system easier to extend.",
    visible: true,
    sortOrder: 2,
  },
];

export const DEFAULT_SKILL_GROUPS = [
  {
    title: "Frontend",
    skills: [
      "TypeScript",
      "React",
      "Next.js",
      "Accessible UI",
      "Tailwind CSS",
      "shadcn/ui",
    ],
    visible: true,
    sortOrder: 0,
  },
  {
    title: "Backend & fundamentals",
    skills: ["Node.js", "REST APIs", "Zod", "C++", "Data structures"],
    visible: true,
    sortOrder: 1,
  },
  {
    title: "Tooling & testing",
    skills: ["Git", "GitHub", "GitHub Actions", "Vitest", "Playwright"],
    visible: true,
    sortOrder: 2,
  },
  {
    title: "AI integration",
    skills: ["Gemini API", "Structured outputs", "AI integrations"],
    visible: true,
    sortOrder: 3,
  },
];
