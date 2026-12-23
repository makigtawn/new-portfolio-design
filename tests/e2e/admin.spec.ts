import { expect, test, type Page } from "@playwright/test";

import { PrismaClient } from "@prisma/client";
import seed from "../../content/site.json";
import { siteContentSchema } from "../../src/lib/content/schema";
const db = new PrismaClient({
  datasources: { db: { url: process.env.TEST_DATABASE_URL } },
});
test.afterAll(async () => {
  await db.$disconnect();
});
const runSubnet = (Date.now() % 200) + 10;
let testAddress = 1;

test.beforeEach(async ({ page }) => {
  testAddress = (testAddress % 240) + 1;
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `198.51.${runSubnet}.${testAddress}`,
  });
  const content = siteContentSchema.parse(seed);
  await db.siteDocument.update({
    where: { id: "site" },
    data: { content, publishedContent: content },
  });
});

async function logIn(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD ?? "");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const sessionCookie = (await page.context().cookies()).find(
    (cookie) => cookie.name === "portfolio_admin_session",
  );
  expect(sessionCookie).toBeDefined();
  expect(sessionCookie?.secure).toBe(true);
}

async function openSection(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Admin sections" })
    .getByRole("button", { name: new RegExp(`^${name}`, "i") })
    .click();
}

test.describe("admin behavior against PostgreSQL", () => {
  test("redirects logged-out visits to the login page", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Sign in to edit.",
    );
  });

  test("wrong passwords stay generic and the sixth attempt is rate limited", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    const password = page.getByLabel("Password");
    const submit = page.getByRole("button", { name: "Sign in" });
    const alert = page.getByText(
      "Unable to sign in. Check the password and try again.",
    );
    const generic = "Unable to sign in. Check the password and try again.";

    for (let attempt = 1; attempt <= 6; attempt += 1) {
      await password.fill(`wrong-${attempt}`);
      const responsePromise = page.waitForResponse((response) =>
        response.url().endsWith("/api/admin/login"),
      );
      await submit.click();
      const response = await responsePromise;
      await expect(alert).toHaveText(generic);
      if (attempt < 6) expect(response.status()).toBe(401);
      else expect(response.status()).toBe(429);
    }
  });

  test("correct login issues a Secure, HTTP-only, Strict eight-hour cookie", async ({
    page,
    context,
  }) => {
    await logIn(page);
    const cookie = (await context.cookies()).find(
      (item) => item.name === "portfolio_admin_session",
    );
    expect(cookie).toBeDefined();
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.secure).toBe(true);
    expect(cookie?.sameSite).toBe("Strict");
    expect(cookie?.expires).toBeGreaterThan(Date.now() / 1000 + 7 * 60 * 60);
  });

  test("admin session remains valid across public and admin navigation", async ({
    page,
    context,
  }) => {
    await logIn(page);
    await page.goto("/");
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("button", { name: "Save draft" }),
    ).toBeVisible();
    expect(
      (await context.cookies()).some(
        (cookie) => cookie.name === "portfolio_admin_session",
      ),
    ).toBe(true);
  });

  test("warns before leaving with unsaved edits", async ({ page }) => {
    await logIn(page);
    await openSection(page, "Profile");
    const proofInput = page.getByLabel(/Bio \(About \/ Approach section\)/);
    await proofInput.fill(`${await proofInput.inputValue()} Updated in test.`);

    let dialogMessage = "";
    page.once("dialog", async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.dismiss();
    });
    await page.getByRole("link", { name: "Preview public site" }).click();
    expect(dialogMessage).toContain("unsaved edits");
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("shows an inline validation error for a malformed email", async ({
    page,
  }) => {
    await logIn(page);
    await openSection(page, "Profile");
    const emailInput = page.getByLabel("Contact email");
    await emailInput.fill("not-an-email");
    await page.getByRole("button", { name: "Save draft" }).click();

    const alert = page.locator("#profile-email-error");
    await expect(alert).toContainText(/email/i);
    await expect(emailInput).toHaveAttribute("aria-invalid", "true");
  });

  test("saves valid content and reloads it from PostgreSQL", async ({
    page,
  }) => {
    await logIn(page);
    await openSection(page, "Profile");
    await page
      .getByLabel(/Bio \(About \/ Approach section\)/)
      .fill("Database-backed proof point.");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    await page.reload();
    await openSection(page, "Profile");
    await expect(
      page.getByLabel(/Bio \(About \/ Approach section\)/),
    ).toHaveValue("Database-backed proof point.");
    const stored = await db.siteDocument.findUniqueOrThrow({
      where: { id: "site" },
    });
    expect(siteContentSchema.parse(stored.content).profile.bio).toBe(
      "Database-backed proof point.",
    );
  });
  test("rejects stale saves without overwriting the database", async ({
    page,
  }) => {
    await logIn(page);
    await openSection(page, "Profile");
    const other = siteContentSchema.parse(seed);
    other.profile.bio = "Saved by another editor.";
    await db.siteDocument.update({
      where: { id: "site" },
      data: { content: other },
    });
    await page
      .getByLabel(/Bio \(About \/ Approach section\)/)
      .fill("Stale edit");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(
      page.getByText(/The draft changed since you loaded it/),
    ).toBeVisible();
    expect(
      siteContentSchema.parse(
        (await db.siteDocument.findUniqueOrThrow({ where: { id: "site" } }))
          .content,
      ).profile.bio,
    ).toBe(other.profile.bio);
  });

  test("supports creating, previewing, saving, and deleting a project with confirmation", async ({
    page,
  }) => {
    await logIn(page);
    await openSection(page, "Projects");
    await page.getByRole("button", { name: "New project" }).click();

    await page
      .getByLabel("Title", { exact: true })
      .fill("Portfolio Telemetry Helper");
    await expect(page.getByLabel("URL slug")).toHaveValue(
      "portfolio-telemetry-helper",
    );
    await page.getByLabel("Role").fill("Full-stack developer");
    await page
      .getByLabel("Summary")
      .fill("Lightweight helper for validating static portfolio deploys.");
    await page
      .getByRole("group", { name: "Cover image" })
      .getByLabel("Alt text")
      .fill("Dashboard preview showing build status and asset checks");
    await page
      .getByLabel("Problem")
      .fill("Manual release checks took too long before pushing.");
    await page
      .getByLabel("Approach")
      .fill("Automated schema and link verification in one small script.");
    await page
      .getByLabel("Outcome")
      .fill("Catches broken links and missing alt text in seconds.");

    await page.getByLabel("Add technology").fill("Vitest");
    await page.getByRole("button", { name: "Add tech" }).click();
    await expect(page.getByText("Vitest")).toBeVisible();

    await page.getByRole("button", { name: "Add GitHub link" }).click();
    await page
      .getByLabel("URL", { exact: true })
      .fill("https://github.com/makigtawn/telemetry-helper");

    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const previewDialog = page.getByRole("dialog");
    await expect(previewDialog).toBeVisible();
    await expect(previewDialog).toContainText("Portfolio Telemetry Helper");
    await previewDialog
      .getByRole("button", { name: "Close preview" })
      .last()
      .click();
    await expect(previewDialog).not.toBeVisible();

    await page.getByRole("button", { name: "Back to projects" }).click();
    await expect(page.getByText("Portfolio Telemetry Helper")).toBeVisible();

    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    expect(
      siteContentSchema
        .parse(
          (await db.siteDocument.findUniqueOrThrow({ where: { id: "site" } }))
            .content,
        )
        .projects.some((p) => p.slug === "portfolio-telemetry-helper"),
    ).toBe(true);

    await page
      .getByRole("button", { name: "Delete Portfolio Telemetry Helper" })
      .click();
    const confirmDialog = page.getByRole("dialog");
    await expect(confirmDialog).toContainText(
      'Delete "Portfolio Telemetry Helper"?',
    );
    await confirmDialog.getByRole("button", { name: "Delete project" }).click();
    await expect(page.getByText("Portfolio Telemetry Helper")).toHaveCount(0);
  });

  test("manages experience, education, and services cleanly", async ({
    page,
  }) => {
    await logIn(page);
    await openSection(page, "Experience");
    await page.getByRole("button", { name: "Add education" }).click();
    await page.getByLabel("Institution").fill("Bahir Dar University");
    await page
      .getByLabel("Program / Degree")
      .fill("B.Sc. Software Engineering");
    await page.getByLabel("Period").last().fill("2022 - 2026");

    await openSection(page, "Services");
    await page.getByRole("button", { name: "Add service" }).click();
    await page.getByLabel("Title").last().fill("API Design");
    await page
      .getByLabel("Description")
      .last()
      .fill("Designing clean, typed REST endpoints and validation schemas.");

    await expect(
      page.getByText("Unsaved edits", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Discard" }).click();
    const discardDialog = page.getByRole("dialog");
    await expect(discardDialog).toContainText("Discard unsaved edits?");
    await discardDialog.getByRole("button", { name: "Discard edits" }).click();
    await expect(page.getByText("Published site is up to date")).toBeVisible();
  });

  test("creates, publishes, hides and restores a reusable public page", async ({
    page,
    context,
  }) => {
    await logIn(page);
    await openSection(page, "Pages");
    await page.getByRole("button", { name: "New page" }).click();
    await page.getByLabel("Page title").fill("Speaking and workshops");
    await page.getByLabel("URL slug").fill("speaking-workshops");
    await page
      .getByLabel("Page summary")
      .fill("Talks and practical workshops available for teams.");
    await page.getByLabel("Publicly visible").check();
    await page.getByLabel("Add to site navigation").check();
    await page.getByLabel("Section title").fill("Available sessions");
    await page
      .getByLabel("Section content")
      .fill("Custom page content saved and published from the CMS.");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByRole("status")).toContainText("Draft saved");
    await page.getByRole("button", { name: "Publish changes" }).click();
    await expect(page.getByRole("status")).toContainText("published");

    const visitor = await context.newPage();
    await visitor.goto("/pages/speaking-workshops");
    await expect(
      visitor.getByRole("heading", { name: "Speaking and workshops" }),
    ).toBeVisible();
    await expect(visitor.getByText(/Custom page content/)).toBeVisible();
    await expect(
      visitor
        .getByRole("navigation", { name: "Primary" })
        .getByRole("link", { name: "Speaking and workshops" }),
    ).toBeVisible();

    await page.getByLabel("Publicly visible").uncheck();
    const hiddenSave = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/admin/content") &&
        response.request().method() === "PUT",
    );
    await page.getByRole("button", { name: "Save draft" }).click();
    expect((await hiddenSave).status()).toBe(200);
    const hiddenPublish = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/admin/publish") &&
        response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Publish changes" }).click();
    expect((await hiddenPublish).status()).toBe(200);
    expect((await visitor.reload())?.status()).toBe(404);

    await page.getByLabel("Publicly visible").check();
    const restoredSave = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/admin/content") &&
        response.request().method() === "PUT",
    );
    await page.getByRole("button", { name: "Save draft" }).click();
    expect((await restoredSave).status()).toBe(200);
    const restoredPublish = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/admin/publish") &&
        response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Publish changes" }).click();
    expect((await restoredPublish).status()).toBe(200);
    await visitor.reload();
    await expect(
      visitor.getByRole("heading", { name: "Speaking and workshops" }),
    ).toBeVisible();
  });

  test("uploads a valid JPEG and rejects an executable named .jpg", async ({
    page,
  }) => {
    await logIn(page);
    await openSection(page, "Profile");
    const jpegUrl = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      return canvas.toDataURL("image/jpeg", 0.8);
    });
    const jpeg = Buffer.from(jpegUrl.split(",")[1] ?? "", "base64");
    const input = page.getByLabel("Upload image for Profile photo");
    await input.setInputFiles({
      name: "pixel.jpg",
      mimeType: "image/jpeg",
      buffer: jpeg,
    });
    const uploadStatus = page.locator("[role='status']").filter({
      hasText: /Uploaded to \/uploads\//,
    });
    await expect(uploadStatus).toContainText("Uploaded");

    const countBeforeInvalidFile = await db.media.count();
    expect(countBeforeInvalidFile).toBeGreaterThan(0);

    await input.setInputFiles({
      name: "program.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("MZ executable disguised as JPEG"),
    });
    await expect(
      page.locator("[role='alert']").filter({
        hasText: /valid JPEG, PNG, or WebP/,
      }),
    ).toBeVisible();
    expect(await db.media.count()).toBe(countBeforeInvalidFile);
  });

  test("rejects an oversized image and logs out", async ({ page, context }) => {
    await logIn(page);
    await openSection(page, "Profile");
    const input = page.getByLabel("Upload image for Profile photo");
    const uploadResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/admin/upload") &&
        response.request().method() === "POST",
    );
    await input.setInputFiles({
      name: "too-large.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 0xff),
    });
    expect((await uploadResponse).status()).toBe(413);
    await expect(
      page.getByText("Images must be smaller than 2 MB."),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/admin$/);
    expect(
      (await context.cookies()).some(
        (item) => item.name === "portfolio_admin_session",
      ),
    ).toBe(true);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    expect(
      (await context.cookies()).some(
        (item) => item.name === "portfolio_admin_session",
      ),
    ).toBe(false);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("mobile admin drawer navigates cleanly without horizontal overflow and zero console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await logIn(page);

    const overflow = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.viewport + 1);

    await page.getByRole("button", { name: "Open admin menu" }).click();
    const drawer = page.locator("#admin-nav-drawer");
    await expect(drawer).toBeVisible();
    await drawer
      .getByRole("navigation", { name: "Mobile admin sections" })
      .getByRole("button", { name: /^Projects/i })
      .click();
    await expect(drawer).not.toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Projects",
    );

    expect(consoleErrors).toEqual([]);
  });
});

test("every imported project is editable, persists, and publishes to its public page", async ({
  page,
  context,
}) => {
  await logIn(page);
  await openSection(page, "Projects");
  for (const project of seed.projects) {
    const row = page.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: project.title, exact: true }),
    });
    await row.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
      project.title,
    );
    await page
      .getByLabel("Summary", { exact: true })
      .fill(`Verified database edit for ${project.title}.`);
    await page.getByRole("button", { name: "Back to projects" }).click();
  }
  await page
    .getByRole("button", { name: "Move Askuala Link down", exact: true })
    .click();
  const location = page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Location Coffee", exact: true }),
  });
  await location
    .getByRole("button", { name: "Unfeature", exact: true })
    .click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  await page.reload();
  await openSection(page, "Projects");
  for (const project of seed.projects)
    await expect(
      page.getByText(`Verified database edit for ${project.title}.`, {
        exact: true,
      }),
    ).toBeVisible();
  const stored = siteContentSchema.parse(
    (await db.siteDocument.findUniqueOrThrow({ where: { id: "site" } }))
      .content,
  );
  expect(stored.projects[1].slug).toBe("askuala-link");
  expect(
    stored.projects.find((p) => p.slug === "location-coffee")?.featured,
  ).toBe(false);
  await page
    .getByRole("button", { name: "Publish changes", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("published");
  const visitor = await context.newPage();
  for (const project of seed.projects) {
    await visitor.goto(`/work/${project.slug}`);
    await expect(visitor.getByRole("heading", { level: 1 })).toHaveText(
      project.title,
    );
    await expect(
      visitor.getByText(`Verified database edit for ${project.title}.`, {
        exact: true,
      }),
    ).toBeVisible();
  }
  await visitor.goto("/");
  await expect(
    visitor.getByRole("link", { name: /Location Coffee/ }),
  ).toHaveCount(0);
  await visitor.close();
});
