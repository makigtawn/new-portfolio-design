import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { normalizeTheme } from "@/src/lib/theme/schema";
import { normalizeSiteContentForSave } from "@/src/lib/admin/content-helpers";
import { siteContentSchema } from "@/src/lib/content/schema";
import seed from "@/content/site.json";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: false }),
}));

const testUrl = process.env.TEST_DATABASE_URL;
// Never run destructive setup against the application's configured database.
describe.skipIf(!testUrl)("theme persistence with isolated PostgreSQL", () => {
  let database: typeof import("@/src/lib/content/database");
  let prisma: ReturnType<(typeof import("@/src/lib/db"))["getPrisma"]>;
  let save: (typeof import("@/app/api/admin/content/route"))["PUT"];
  let publish: (typeof import("@/app/api/admin/publish/route"))["POST"];
  const content = () => ({
    ...siteContentSchema.parse(seed),
    theme: normalizeTheme(),
  });
  const request = (body: unknown) =>
    new Request("http://localhost/api/admin/content", {
      method: "POST",
      body: JSON.stringify(body),
    });

  beforeAll(async () => {
    const url = new URL(testUrl!);
    if (
      !["127.0.0.1", "localhost"].includes(url.hostname) ||
      url.pathname !== "/theme_test"
    )
      throw new Error("Use a local database named theme_test.");
    vi.stubEnv("DATABASE_URL", testUrl!);
    database = await import("@/src/lib/content/database");
    prisma = (await import("@/src/lib/db")).getPrisma();
    save = (await import("@/app/api/admin/content/route")).PUT;
    publish = (await import("@/app/api/admin/publish/route")).POST;
  });
  beforeEach(async () => {
    await prisma.auditLog.deleteMany();
    await prisma.siteDocument.deleteMany();
  });
  afterAll(async () => {
    await prisma?.$disconnect();
    vi.unstubAllEnvs();
  });

  it("saves every token, reloads the draft, then publishes only the latest validated snapshot", async () => {
    const original = content();
    await database.publishDraft(original);
    const edited = structuredClone(original);
    edited.theme.colors.light.accent = "#704030";
    edited.labels.projects = "Selected projects";
    edited.projects[0].summary = "Database-backed project summary";
    edited.certifications = [
      {
        title: "Production CMS",
        issuer: "Portfolio test",
        period: "2026",
        visible: true,
        sortOrder: 0,
      },
    ];
    const normalized = normalizeSiteContentForSave(edited);
    expect(
      (await save(request({ expectedContent: original, content: normalized })))
        .status,
    ).toBe(200);
    expect((await database.getDatabaseContent("draft"))?.theme).toEqual(
      edited.theme,
    );
    expect((await database.getDatabaseContent("draft"))?.labels.projects).toBe(
      "Selected projects",
    );
    expect((await database.getDatabaseContent("published"))?.theme).toEqual(
      original.theme,
    );
    const loaded = await import("@/src/lib/content/load");
    expect((await loaded.getDraftSiteContent()).theme).toEqual(edited.theme);
    expect(
      (
        await publish(
          request({ expectedContent: normalized, content: normalized }),
        )
      ).status,
    ).toBe(200);
    expect((await loaded.getPublishedSiteContent()).theme).toEqual(
      edited.theme,
    );
    expect(
      (await loaded.getPublishedSiteContent()).certifications[0]?.title,
    ).toBe("Production CMS");
    expect(await prisma.revision.count()).toBe(3);
  });
  it("rejects stale saves and keeps the latest draft", async () => {
    const original = content();
    await database.saveDraft(original);
    const edited = content();
    edited.theme.colors.light.accent = "#704030";
    expect(
      (await save(request({ expectedContent: original, content: edited })))
        .status,
    ).toBe(200);
    expect(
      (await save(request({ expectedContent: original, content: original })))
        .status,
    ).toBe(409);
    expect((await database.getDatabaseContent("draft"))?.theme).toEqual(
      edited.theme,
    );
  });
  it("rejects publication from a stale tab without changing draft, publication or history", async () => {
    const original = content();
    await database.publishDraft(original);
    const latest = structuredClone(original);
    latest.profile.name = "Latest draft";
    await database.saveDraft(latest, "admin", original);
    const revisions = await prisma.revision.count();
    const audits = await prisma.auditLog.count();
    const response = await publish(
      request({ expectedContent: original, content: original }),
    );
    expect(response.status).toBe(409);
    expect(await database.getDatabaseContent("draft")).toEqual(latest);
    expect(await database.getDatabaseContent("published")).toEqual(original);
    expect(await prisma.revision.count()).toBe(revisions);
    expect(await prisma.auditLog.count()).toBe(audits);
    expect((await publish(request({ content: latest }))).status).toBe(400);
  });
  it("returns a clear failure when a database transaction fails, preserving published data", async () => {
    const original = content();
    await database.publishDraft(original);
    const transaction = vi
      .spyOn(prisma, "$transaction")
      .mockRejectedValueOnce(new Error("Database unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      (await publish(request({ expectedContent: original, content: original })))
        .status,
    ).toBe(503);
    transaction.mockRestore();
    log.mockRestore();
    expect((await database.getDatabaseContent("published"))?.theme).toEqual(
      original.theme,
    );
  });
  it("rejects malformed colors before writing", async () => {
    const invalid = content();
    invalid.theme.colors.light.background = "red";
    expect(
      (await save(request({ expectedContent: content(), content: invalid })))
        .status,
    ).toBe(400);
    expect(await database.getDatabaseContent("draft")).toBeNull();
  });
  it("allows inaccessible drafts but rejects publication on the server without changing published content", async () => {
    const original = content();
    await database.publishDraft(original);
    const invalid = content();
    invalid.theme.colors.dark.foreground = invalid.theme.colors.dark.background;
    expect(
      (await save(request({ expectedContent: original, content: invalid })))
        .status,
    ).toBe(200);
    const response = await publish(
      request({ expectedContent: invalid, content: invalid }),
    );
    expect(response.status).toBe(422);
    expect((await response.json()).error).toContain("dark");
    expect((await database.getDatabaseContent("published"))?.theme).toEqual(
      original.theme,
    );
    await expect(database.publishDraft(invalid)).rejects.toThrow("requires");
    expect(await prisma.revision.count()).toBe(2);
  });
  it("seeds a clean database idempotently and preserves existing edited content", async () => {
    const seedDatabase = () =>
      promisify(execFile)(process.execPath, ["prisma/seed.mjs"], {
        cwd: process.cwd(),
        env: { ...process.env, DATABASE_URL: testUrl! },
      });
    await seedDatabase();
    const initial = await prisma.siteDocument.findUniqueOrThrow({
      where: { id: "site" },
    });
    expect(siteContentSchema.parse(initial.content)).toEqual(
      siteContentSchema.parse(seed),
    );
    expect(siteContentSchema.parse(initial.publishedContent)).toEqual(
      siteContentSchema.parse(seed),
    );
    const edited = siteContentSchema.parse(initial.content);
    edited.profile.name = "Preserved owner edit";
    await database.saveDraft(edited);
    const before = await prisma.siteDocument.findUniqueOrThrow({
      where: { id: "site" },
    });
    const revisionCount = await prisma.revision.count();
    const auditCount = await prisma.auditLog.count();
    await seedDatabase();
    await seedDatabase();
    expect(await prisma.siteDocument.count()).toBe(1);
    expect(
      await prisma.siteDocument.findUniqueOrThrow({ where: { id: "site" } }),
    ).toEqual(before);
    expect(await prisma.revision.count()).toBe(revisionCount);
    expect(await prisma.auditLog.count()).toBe(auditCount);
  });

  it("stores and serves sanitized uploaded bytes immediately without public build assets", async () => {
    const sharp = (await import("sharp")).default;
    const upload = (await import("@/app/api/admin/upload/route")).POST;
    const serve = (await import("@/app/uploads/[filename]/route")).GET;
    const bytes = await sharp({
      create: { width: 30, height: 20, channels: 3, background: "#aabbcc" },
    })
      .png()
      .toBuffer();
    const form = new FormData();
    form.set(
      "file",
      new File([new Uint8Array(bytes)], "image.png", { type: "image/png" }),
    );
    const response = await upload(
      new Request("http://localhost/api/admin/upload", {
        method: "POST",
        body: form,
      }),
    );
    expect(response.status).toBe(200);
    const result = (await response.json()) as { path: string; mediaId: string };
    const image = await serve(new Request("http://localhost" + result.path), {
      params: Promise.resolve({ filename: result.path.split("/").at(-1)! }),
    });
    expect(image.status).toBe(200);
    const decoded = await sharp(
      new Uint8Array(await image.arrayBuffer()),
    ).metadata();
    expect(decoded.width).toBe(30);
    expect(decoded.height).toBe(20);
    await prisma.media.delete({ where: { id: result.mediaId } });
  });

  it("stores and serves a résumé PDF from PostgreSQL", async () => {
    const upload = (await import("@/app/api/admin/asset/route")).POST;
    const serve = (await import("@/app/uploads/[filename]/route")).GET;
    const form = new FormData();
    form.set(
      "file",
      new File([new TextEncoder().encode("%PDF-1.4\n%%EOF")], "resume.pdf", {
        type: "application/pdf",
      }),
    );
    const response = await upload(
      new Request("http://localhost/api/admin/asset", {
        method: "POST",
        body: form,
      }),
    );
    expect(response.status).toBe(200);
    const result = (await response.json()) as { path: string; mediaId: string };
    const document = await serve(
      new Request("http://localhost" + result.path),
      { params: Promise.resolve({ filename: result.path.split("/").at(-1)! }) },
    );
    expect(document.status).toBe(200);
    expect(document.headers.get("content-type")).toBe("application/pdf");
    expect(await document.text()).toContain("%PDF-1.4");
    await prisma.media.delete({ where: { id: result.mediaId } });
  });
});
