import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { PrismaClient } from "@prisma/client";
import seed from "../../content/site.json";
import { siteContentSchema } from "../../src/lib/content/schema";
import { normalizeTheme } from "../../src/lib/theme/schema";

const testUrl = process.env.TEST_DATABASE_URL;
test.describe("theme customization with PostgreSQL", () => {
  test.skip(!testUrl, "Requires the isolated local theme_test database.");
  let prisma: PrismaClient;
  test.beforeAll(async () => {
    const url = new URL(testUrl!);
    if (
      !["127.0.0.1", "localhost"].includes(url.hostname) ||
      url.pathname !== "/theme_test"
    )
      throw new Error("Use a local theme_test database.");
    prisma = new PrismaClient({ datasources: { db: { url: testUrl } } });
  });
  test.afterEach(async ({ page }) => {
    // Restore the isolated public fixture through the same invalidation path.
    const content = {
      ...siteContentSchema.parse(seed),
      theme: normalizeTheme(),
    };
    const restored = await page.request.post("/api/admin/publish", {
      data: {
        expectedContent: (
          await prisma.siteDocument.findUniqueOrThrow({ where: { id: "site" } })
        ).content,
        content,
      },
    });
    expect(restored.status()).toBe(200);
    // Materialize the restored page before stopping the server. Next's disk
    // cache can otherwise retain the stale test page across server restarts.
    expect((await page.request.get("/")).status()).toBe(200);
  });
  test.afterAll(async () => {
    await prisma?.$disconnect();
  });
  test.beforeEach(async () => {
    const content = {
      ...siteContentSchema.parse(seed),
      theme: normalizeTheme(),
    };
    await prisma.siteDocument.upsert({
      where: { id: "site" },
      create: { id: "site", content, publishedContent: content },
      update: { content, publishedContent: content },
    });
  });
  test("previews, saves, reloads, discards, publishes and independently renders light/dark/system palettes", async ({
    page,
    context,
  }) => {
    await page.goto("/admin/login");
    await page
      .getByLabel("Password", { exact: true })
      .fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    // Reset the public cache through the real publish boundary after seeding.
    const baseline = {
      ...siteContentSchema.parse(seed),
      theme: normalizeTheme(),
    };
    expect(
      (
        await page.request.post("/api/admin/publish", {
          data: { expectedContent: baseline, content: baseline },
        })
      ).status(),
    ).toBe(200);
    const openTheme = () =>
      page
        .getByRole("navigation", { name: "Admin sections" })
        .getByRole("button", { name: /^Appearance/ })
        .click();
    await openTheme();
    await page.getByText("Fine-tune colors", { exact: true }).click();
    const preview = page
      .frameLocator('iframe[title="Website appearance preview"]')
      .locator(".site-appearance");
    await page.getByLabel("Color set to edit").selectOption("dark");
    await expect(preview).toHaveCSS("background-color", "rgb(27, 26, 23)");
    await expect(
      page.getByText("Published site is up to date", { exact: true }),
    ).toBeVisible();
    await page.getByLabel("Color set to edit").selectOption("light");
    await page.getByLabel("Page background", { exact: true }).fill("#FFF4E8");
    await expect(preview).toHaveCSS("background-color", "rgb(255, 244, 232)");
    await page
      .getByLabel("Primary button and accent color", { exact: true })
      .fill("#704030");
    await expect(
      preview.getByRole("link", {
        name: seed.hero.primaryCta.label,
        exact: true,
      }),
    ).toHaveCSS("background-color", "rgb(112, 64, 48)");
    await expect(
      page.getByText("Unsaved edits", { exact: true }),
    ).toBeVisible();
    await page.waitForTimeout(3300); // Exceeds the autosave interval: theme experiments must remain local.
    const stored = await prisma.siteDocument.findUniqueOrThrow({
      where: { id: "site" },
    });
    expect(
      siteContentSchema.parse(stored.content).theme?.colors.light.background,
    ).toBe("#F6F3EE");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    await page.reload();
    await openTheme();
    await page.getByText("Fine-tune colors", { exact: true }).click();
    await expect(
      page.getByLabel("Page background", { exact: true }),
    ).toHaveValue("#FFF4E8");
    await page.getByLabel("Page background", { exact: true }).fill("#FFFFFF");
    await page.getByRole("button", { name: "Discard", exact: true }).click();
    await page
      .getByRole("button", { name: "Discard edits", exact: true })
      .click();
    await expect(
      page.getByLabel("Page background", { exact: true }),
    ).toHaveValue("#FFF4E8");
    const visitor = await context.newPage();
    await visitor.goto("/");
    await expect(visitor.locator("body")).toHaveCSS(
      "background-color",
      "rgb(246, 243, 238)",
    );
    await page.getByRole("button", { name: "Publish changes" }).click();
    await expect(page.getByRole("status")).toContainText("published");
    await visitor.reload();
    await expect(visitor.locator("body")).toHaveCSS(
      "background-color",
      "rgb(255, 244, 232)",
    );
    await expect(
      visitor.getByRole("link", {
        name: seed.hero.primaryCta.label,
        exact: true,
      }),
    ).toHaveCSS("background-color", "rgb(112, 64, 48)");
    await visitor.emulateMedia({ colorScheme: "dark" });
    await expect(visitor.locator("body")).toHaveCSS(
      "background-color",
      "rgb(255, 244, 232)",
    );
    await page.getByLabel("Color set to edit").selectOption("dark");
    await page.getByLabel("Page background", { exact: true }).fill("#201D19");
    await expect(preview).toHaveCSS("background-color", "rgb(32, 29, 25)");
    await page.getByLabel("Visitor theme mode").selectOption("dark");
    await page.getByRole("button", { name: "Publish changes" }).click();
    await expect(page.getByRole("status")).toContainText("published");
    await visitor.emulateMedia({ colorScheme: "light" });
    await visitor.reload();
    await expect(visitor.locator("body")).toHaveCSS(
      "background-color",
      "rgb(32, 29, 25)",
    );
    await expect(visitor.locator("body")).toHaveCSS(
      "color",
      "rgb(255, 248, 242)",
    );
    await page.getByLabel("Visitor theme mode").selectOption("system");
    await page.getByRole("button", { name: "Publish changes" }).click();
    await expect(page.getByRole("status")).toContainText("published");
    await visitor.reload();
    await expect(visitor.locator("body")).toHaveCSS(
      "background-color",
      "rgb(255, 244, 232)",
    );
    await visitor.emulateMedia({ colorScheme: "dark" });
    await expect(visitor.locator("body")).toHaveCSS(
      "background-color",
      "rgb(32, 29, 25)",
    );
    await page
      .getByLabel("Headings and body text", { exact: true })
      .fill("#201D19");
    await page.getByRole("button", { name: "Publish changes" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "requires" }),
    ).toContainText("requires");
    // Bypass client validation to verify the actual server publishing boundary.
    const document = await prisma.siteDocument.findUniqueOrThrow({
      where: { id: "site" },
    });
    const invalid = siteContentSchema.parse(document.content);
    invalid.theme!.colors.dark.foreground = "#201D19";
    const response = await page.request.post("/api/admin/publish", {
      data: { expectedContent: document.content, content: invalid },
    });
    expect(response.status()).toBe(422);
    await visitor.reload();
    await expect(visitor.locator("body")).toHaveCSS(
      "color",
      "rgb(255, 248, 242)",
    );
    await page
      .getByLabel("Headings and body text", { exact: true })
      .fill("invalid");
    await expect(
      page.getByLabel("Headings and body text", { exact: true }),
    ).toHaveAttribute("aria-invalid", "true");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "six-digit" }),
    ).toContainText("six-digit");
    await visitor.close();
  });
  test("retains edits made during a save and after a failed save", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page
      .getByLabel("Password", { exact: true })
      .fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page
      .getByRole("navigation", { name: "Admin sections" })
      .getByRole("button", { name: /^Appearance/ })
      .click();
    await page.getByText("Fine-tune colors", { exact: true }).click();
    const accent = page.getByLabel("Primary button and accent color", {
      exact: true,
    });
    await accent.fill("#704030");
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      "**/api/admin/content",
      async (route) => {
        await gate;
        await route.continue();
      },
      { times: 1 },
    );
    await page.getByRole("button", { name: "Save draft" }).click();
    await accent.fill("#603020");
    release();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    await expect(accent).toHaveValue("#603020");
    await expect(
      page.getByText("Unsaved edits", { exact: true }),
    ).toBeVisible();
    await page.route(
      "**/api/admin/content",
      (route) =>
        route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ error: "Test database unavailable" }),
        }),
      { times: 1 },
    );
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Test database unavailable" }),
    ).toBeVisible();
    await expect(accent).toHaveValue("#603020");
    await expect(
      page.getByText("Unsaved edits", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    await page.reload();
    await page
      .getByRole("navigation", { name: "Admin sections" })
      .getByRole("button", { name: /^Appearance/ })
      .click();
    await page.getByText("Fine-tune colors", { exact: true }).click();
    await expect(accent).toHaveValue("#603020");
  });
  test("publishes a complete visual configuration and uploaded media without rebuilding", async ({
    page,
    context,
    request,
  }) => {
    test.setTimeout(90000);
    expect(
      (await request.post("/api/admin/publish", { data: {} })).status(),
    ).toBe(401);
    await page.goto("/admin/login");
    await page
      .getByLabel("Password", { exact: true })
      .fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    const openAppearance = () =>
      page
        .getByRole("navigation", { name: "Admin sections" })
        .getByRole("button", { name: /^Appearance/ })
        .click();
    await openAppearance();
    await page.getByText("Fine-tune colors", { exact: true }).click();
    const frame = page.frameLocator(
      'iframe[title="Website appearance preview"]',
    );
    await page
      .getByLabel("Primary button and accent color", { exact: true })
      .fill("#704030");
    await page.getByText("Typography", { exact: true }).click();
    await page
      .getByLabel("Heading font", { exact: true })
      .selectOption("Georgia");
    await page
      .getByLabel("Body font", { exact: true })
      .selectOption("System Sans");
    await page.getByLabel("Body font size (px)", { exact: true }).fill("18");
    await page.getByLabel("Hero heading size (px)", { exact: true }).fill("64");
    await page.getByLabel("Heading weight", { exact: true }).fill("700");
    await expect(frame.locator("#hero-title")).toHaveCSS(
      "font-family",
      /Georgia/,
    );
    await expect(frame.locator("#hero-title")).toHaveCSS("font-weight", "700");
    await expect(frame.locator("#hero-title")).toHaveCSS("font-size", "64px");
    await page.getByText("Layout, header and footer", { exact: true }).click();
    for (const [label, value] of [
      ["Content width (px)", "1000"],
      ["Section spacing (px)", "64"],
      ["Header height (px)", "96"],
      ["Card padding (px)", "16"],
      ["Desktop project columns", "2"],
    ] as const)
      await page.getByLabel(label, { exact: true }).fill(value);
    await page
      .getByLabel("Header position", { exact: true })
      .selectOption("sticky");
    await page
      .getByLabel("Hero alignment", { exact: true })
      .selectOption("center");
    await expect(frame.locator(".site-header")).toHaveCSS("width", "1000px");
    await expect(frame.locator(".site-header")).toHaveCSS("min-height", "96px");
    await expect(frame.locator(".hero-section")).toHaveCSS(
      "text-align",
      "center",
    );
    await page
      .getByText("Components, images and motion", { exact: true })
      .click();
    await page.getByLabel("Button radius (px)", { exact: true }).fill("20");
    await page
      .getByLabel("Shadow intensity", { exact: true })
      .selectOption("soft");
    await page
      .getByLabel("Project image proportions", { exact: true })
      .selectOption("square");
    await page
      .getByLabel("Animation level", { exact: true })
      .selectOption("none");
    await expect(frame.locator(".site-card").first()).toHaveCSS(
      "padding",
      "16px",
    );
    await expect(frame.locator(".hero-section .site-button").first()).toHaveCSS(
      "border-radius",
      "20px",
    );
    await expect(frame.locator(".site-media img").first()).toHaveCSS(
      "aspect-ratio",
      "1 / 1",
    );
    await page.getByText("Logo and hero image", { exact: true }).click();
    const png = await sharp({
      create: { width: 240, height: 160, channels: 3, background: "#c4a27c" },
    })
      .png()
      .toBuffer();
    await page
      .getByLabel("Upload image for Hero image", { exact: true })
      .setInputFiles({
        name: "cms-hero.png",
        mimeType: "image/png",
        buffer: png,
      });
    await expect(page.locator("#appearance-hero-src")).toHaveValue(
      /^\/uploads\//,
    );
    const imagePath = await page.locator("#appearance-hero-src").inputValue();
    await page.locator("#appearance-hero-alt").fill("CMS uploaded hero");
    await page
      .getByLabel("Hero horizontal focal point", { exact: true })
      .fill("0.2");
    await expect(frame.getByAltText("CMS uploaded hero")).toHaveCSS(
      "object-position",
      "20% 50%",
    );
    await expect
      .poll(() =>
        frame
          .getByAltText("CMS uploaded hero")
          .evaluate((image) => (image as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    const served = await request.get(imagePath);
    expect(served.status()).toBe(200);
    expect(served.headers()["content-type"]).toBe("image/png");
    await page
      .getByLabel("Upload image for Website logo", { exact: true })
      .setInputFiles({
        name: "cms-logo.png",
        mimeType: "image/png",
        buffer: png,
      });
    await expect(page.locator("#appearance-logo-src")).toHaveValue(
      /^\/uploads\//,
    );
    await page.locator("#appearance-logo-alt").fill("CMS logo");
    await expect(frame.getByAltText("CMS logo")).toBeVisible();
    await page.getByText("Sections and navigation", { exact: true }).click();
    await page
      .locator("summary")
      .filter({ hasText: /^about$/ })
      .click();
    await page.getByLabel("Show about", { exact: true }).uncheck();
    await expect(frame.locator('[data-section="about"]')).toHaveCount(0);
    await page
      .getByRole("button", { name: "Add navigation link", exact: true })
      .click();
    await page
      .getByLabel("Navigation label 4", { exact: true })
      .fill("Services");
    await page
      .getByLabel("Navigation target 4", { exact: true })
      .fill("/#services");
    await expect(
      frame
        .locator("#site-menu")
        .getByRole("link", { name: "Services", exact: true }),
    ).toBeVisible();
    await page
      .getByLabel("Preview viewport", { exact: true })
      .selectOption("390");
    await expect(
      frame.getByRole("button", { name: "Menu", exact: true }),
    ).toBeVisible();
    expect(
      await frame
        .locator("body")
        .evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
    ).toBe(true);
    await page
      .getByLabel("Preview viewport", { exact: true })
      .selectOption("768");
    expect(await frame.locator("body").evaluate(() => window.innerWidth)).toBe(
      768,
    );
    await page
      .getByLabel("Preview viewport", { exact: true })
      .selectOption("1280");
    await page
      .getByLabel("Preview page", { exact: true })
      .selectOption(seed.projects[0].slug);
    await expect(
      frame.getByRole("heading", { name: seed.projects[0].title, exact: true }),
    ).toHaveCSS("font-family", /Georgia/);
    await page.getByLabel("Preview page", { exact: true }).selectOption("");
    await page.getByRole("button", { name: "Save draft", exact: true }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Draft saved" }),
    ).toBeVisible();
    await page.reload();
    await openAppearance();
    await page.getByText("Typography", { exact: true }).click();
    await expect(page.getByLabel("Heading font", { exact: true })).toHaveValue(
      "Georgia",
    );
    await expect(frame.getByAltText("CMS uploaded hero")).toBeVisible();
    await page
      .getByRole("button", { name: "Publish changes", exact: true })
      .click();
    await expect(
      page.getByRole("status").filter({ hasText: "published" }),
    ).toBeVisible();
    const visitor = await context.newPage();
    await visitor.goto("/");
    await expect(visitor.locator("#hero-title")).toHaveCSS(
      "font-family",
      /Georgia/,
    );
    await expect(visitor.locator(".site-header")).toHaveCSS("width", "1000px");
    await expect(
      visitor.locator(".hero-section .site-button").first(),
    ).toHaveCSS("background-color", "rgb(112, 64, 48)");
    await expect(
      visitor.locator(".hero-section .site-button").first(),
    ).toHaveCSS("border-radius", "20px");
    await expect(visitor.getByAltText("CMS uploaded hero")).toBeVisible();
    await expect(visitor.getByAltText("CMS logo")).toBeVisible();
    await expect(visitor.locator('[data-section="about"]')).toHaveCount(0);
    await visitor.reload();
    await expect(visitor.locator("#hero-title")).toHaveCSS(
      "font-family",
      /Georgia/,
    );
    await expect
      .poll(() =>
        visitor
          .getByAltText("CMS uploaded hero")
          .evaluate((image) => (image as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    // Revision restore uses the saved configuration and never requires a rebuild.
    const revisions = await prisma.revision.findMany({
      where: { documentId: "site" },
      orderBy: { createdAt: "desc" },
    });
    expect(revisions.length).toBeGreaterThan(0);
    expect(
      (
        await page.request.post("/api/admin/revisions", {
          data: { id: revisions[0].id },
        })
      ).status(),
    ).toBe(200);
    await visitor.close();
  });
});
