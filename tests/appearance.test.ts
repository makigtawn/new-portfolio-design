import { describe, expect, it } from "vitest";
import { normalizeTheme, themeSchema } from "@/src/lib/theme/schema";
import { themeToCssVariables } from "@/src/lib/theme/tokens";
import { getSections } from "@/src/lib/content/sections";
import { siteContentSchema } from "@/src/lib/content/schema";
import source from "@/content/site.json";

describe("bounded appearance configuration", () => {
  it("normalizes old themes with complete defaults without losing content", () => {
    const base = normalizeTheme();
    const { layout: _layout, components: _components, ...legacy } = base;
    expect(themeSchema.parse(legacy).layout.contentWidth).toBe(1200);
    expect(themeSchema.parse(legacy).components.buttonRadius).toBe(6);
    expect(_layout).toBeDefined();
    expect(_components).toBeDefined();
  });
  it("rejects unsafe fonts, extreme dimensions and invalid focal points or links", () => {
    const theme = normalizeTheme();
    expect(
      themeSchema.safeParse({
        ...theme,
        typography: {
          ...theme.typography,
          headingFont: "serif; background:url(evil)",
        },
      }).success,
    ).toBe(false);
    expect(
      themeSchema.safeParse({
        ...theme,
        layout: { ...theme.layout, contentWidth: 9000 },
      }).success,
    ).toBe(false);
    expect(
      siteContentSchema.safeParse({
        ...source,
        navigation: [
          {
            label: "Bad",
            href: "javascript:alert(1)",
            visible: true,
            sortOrder: 0,
          },
        ],
      }).success,
    ).toBe(false);
    expect(
      siteContentSchema.safeParse({
        ...source,
        hero: {
          ...source.hero,
          image: { src: "/logo.png", alt: "Logo", focalX: 4 },
        },
      }).success,
    ).toBe(false);
  });
  it("generates typography, layout, component and image variables from the same saved theme", () => {
    const theme = normalizeTheme();
    theme.typography.headingFont = "Georgia";
    theme.layout.contentWidth = 1000;
    theme.components.buttonRadius = 20;
    theme.imageStyle.aspectRatio = "square";
    const css = themeToCssVariables(theme);
    expect(css).toContain("--design-heading-font: Georgia");
    expect(css).toContain("--design-content-width: 1000px");
    expect(css).toContain("--design-button-radius: 20px");
    expect(css).toContain("--design-image-ratio: 1;");
  });
  it("retains section visibility, backgrounds, images and ordering with missing legacy sections", () => {
    const content = siteContentSchema.parse(source);
    content.sections = [
      {
        id: "services",
        title: "Services",
        subtitle: "Description",
        visible: false,
        sortOrder: -2,
        background: "surface",
        image: { src: "/work/clinic.png", alt: "Clinic" },
      },
    ];
    const sections = getSections(content);
    expect(
      sections.every((section) => Number.isInteger(section.sortOrder)),
    ).toBe(true);
    expect(siteContentSchema.safeParse({ ...content, sections }).success).toBe(
      true,
    );
    expect(sections[0]).toMatchObject({
      id: "services",
      visible: false,
      background: "surface",
      image: { alt: "Clinic" },
    });
    expect(sections.some((section) => section.id === "hero")).toBe(true);
  });
});
