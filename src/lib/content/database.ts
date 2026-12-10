import { assertThemePublishable } from "@/src/lib/theme/contrast";
import { areSiteContentsEqual } from "@/src/lib/admin/content-helpers";
import { getPrisma } from "@/src/lib/db";
import { siteContentSchema, type SiteContent } from "./schema";

export async function getDatabaseContent(
  status: "draft" | "published",
): Promise<SiteContent | null> {
  const document = await getPrisma().siteDocument.findUnique({
    where: { id: "site" },
  });
  if (!document) return null;
  const source =
    status === "published" ? document.publishedContent : document.content;
  if (!source) return null;
  return siteContentSchema.parse(source);
}

export class ContentConflictError extends Error {
  constructor() {
    super(
      "The draft changed since you loaded it. Reload the latest draft before saving again.",
    );
  }
}

export async function saveDraft(
  content: SiteContent,
  actorId = "admin",
  expectedContent?: SiteContent,
): Promise<void> {
  const validated = siteContentSchema.parse(content);
  await getPrisma().$transaction(
    async (transaction) => {
      const existing = await transaction.siteDocument.findUnique({
        where: { id: "site" },
      });
      if (
        existing &&
        expectedContent &&
        !areSiteContentsEqual(
          siteContentSchema.parse(existing.content),
          expectedContent,
        )
      )
        throw new ContentConflictError();
      await transaction.siteDocument.upsert({
        where: { id: "site" },
        update: { content: validated, status: "draft" },
        create: { id: "site", content: validated, status: "draft" },
      });
      await transaction.revision.create({
        data: {
          documentId: "site",
          entityType: "SiteDocument",
          snapshot: validated,
          actorId,
          note: "Saved draft",
        },
      });
      await transaction.auditLog.create({
        data: {
          actorId,
          action: "draft.save",
          entityType: "SiteDocument",
          entityId: "site",
          summary: "Updated the portfolio draft",
        },
      });
    },
    { isolationLevel: "Serializable" },
  );
}

export async function publishDraft(
  content: SiteContent,
  actorId = "admin",
  note?: string,
  expectedContent?: SiteContent,
): Promise<void> {
  const validated = siteContentSchema.parse(content);
  assertThemePublishable(validated.theme);
  await getPrisma().$transaction(
    async (transaction) => {
      const existing = await transaction.siteDocument.findUnique({
        where: { id: "site" },
      });
      if (
        expectedContent &&
        (!existing ||
          !areSiteContentsEqual(
            siteContentSchema.parse(existing.content),
            expectedContent,
          ))
      )
        throw new ContentConflictError();
      const document = await transaction.siteDocument.upsert({
        where: { id: "site" },
        update: {
          content: validated,
          publishedContent: validated,
          status: "published",
          publishedAt: new Date(),
        },
        create: {
          id: "site",
          content: validated,
          publishedContent: validated,
          status: "published",
          publishedAt: new Date(),
        },
      });
      await transaction.revision.create({
        data: {
          documentId: document.id,
          entityType: "SiteDocument",
          snapshot: validated,
          actorId,
          note,
        },
      });
      await transaction.auditLog.create({
        data: {
          actorId,
          action: "draft.publish",
          entityType: "SiteDocument",
          entityId: document.id,
          summary: "Published the portfolio draft",
        },
      });
    },
    { isolationLevel: "Serializable" },
  );
}

export async function listRevisions() {
  if (!process.env.DATABASE_URL) return [];
  return getPrisma().revision.findMany({
    where: { documentId: "site" },
    orderBy: { createdAt: "desc" },
    select: { id: true, note: true, actorId: true, createdAt: true },
  });
}

export async function revertRevision(id: string, actorId = "admin") {
  const revision = await getPrisma().revision.findUnique({ where: { id } });
  if (!revision || revision.documentId !== "site")
    throw new Error("Revision not found.");
  const content = siteContentSchema.parse(revision.snapshot);
  await getPrisma().$transaction([
    getPrisma().siteDocument.update({
      where: { id: "site" },
      data: { content, status: "draft" },
    }),
    getPrisma().auditLog.create({
      data: {
        actorId,
        action: "revision.revert",
        entityType: "SiteDocument",
        entityId: "site",
        summary: `Restored revision ${id} to the draft`,
      },
    }),
  ]);
}
