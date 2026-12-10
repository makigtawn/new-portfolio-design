import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  areSiteContentsEqual,
  createUniqueProjectSlug,
  findPlaceholderFindings,
  moveArrayItem,
  normalizeSiteContentForSave,
  validateSingleProject,
  validateSiteContentWithSections,
} from "@/src/lib/admin/content-helpers";
import { parseSiteContent } from "@/src/lib/content/schema";

const sitePath = fileURLToPath(
  new URL("../content/site.json", import.meta.url),
);
const baseContent = parseSiteContent(readFileSync(sitePath, "utf8"));

describe("admin content helpers", () => {
  it("compares contents identically when optional empty education is normalized", () => {
    const withEmptyEducation = { ...baseContent, education: [] };
    expect(areSiteContentsEqual(baseContent, withEmptyEducation)).toBe(true);
    expect(
      normalizeSiteContentForSave(withEmptyEducation).education,
    ).toBeUndefined();
  });

  it("ignores object key order but preserves array order and changed values", () => {
    const reordered = {
      ...baseContent,
      profile: Object.fromEntries(
        Object.entries(baseContent.profile).reverse(),
      ),
    } as typeof baseContent;
    expect(areSiteContentsEqual(baseContent, reordered)).toBe(true);
    expect(
      areSiteContentsEqual(baseContent, {
        ...baseContent,
        projects: [...baseContent.projects].reverse(),
      }),
    ).toBe(false);
    expect(
      areSiteContentsEqual(baseContent, {
        ...baseContent,
        profile: { ...baseContent.profile, name: "Different" },
      }),
    ).toBe(false);
  });

  it("maps validation errors to the right admin section and field path", () => {
    const invalid = {
      ...baseContent,
      profile: { ...baseContent.profile, email: "bad-email" },
      projects: baseContent.projects.map((project, index) =>
        index === 0
          ? { ...project, cover: { ...project.cover, alt: "" } }
          : project,
      ),
    };
    const result = validateSiteContentWithSections(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.countsBySection.profile).toBe(1);
      expect(result.countsBySection.projects).toBe(1);
      expect(result.byPath["profile.email"]).toBeTruthy();
      expect(result.byPath["projects.0.cover.alt"]).toBe(
        "Alt text is required.",
      );
    }
  });

  it("detects duplicate project slugs when validating a single project", () => {
    const first = baseContent.projects[0]!;
    const second = { ...baseContent.projects[1]!, slug: first.slug };
    const errors = validateSingleProject(second, [first, second], 1);
    expect(errors.slug).toMatch(/already uses this slug/i);
  });

  it("generates unique project slugs from titles", () => {
    expect(
      createUniqueProjectSlug("Clinic Queue Manager", ["clinic-queue-manager"]),
    ).toBe("clinic-queue-manager-2");
    expect(createUniqueProjectSlug("   ", ["new-project"])).toBe(
      "new-project-2",
    );
  });

  it("reorders items safely without mutating the source array", () => {
    const source = ["a", "b", "c"];
    expect(moveArrayItem(source, 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveArrayItem(source, 0, -1)).toEqual(["a", "b", "c"]);
    expect(source).toEqual(["a", "b", "c"]);
  });

  it("flags placeholder markers in site content", () => {
    const findings = findPlaceholderFindings(baseContent);
    expect(findings.length).toBeGreaterThan(0);
    expect(findings.some((item) => item.section === "settings")).toBe(true);
  });
});
