import "../scripts/load-env.mjs";
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";

const prisma = new PrismaClient();
const replace = process.argv.includes("--replace-and-archive");
try {
  const content = JSON.parse(
    fs.readFileSync(new URL("../content/site.json", import.meta.url), "utf8"),
  );
  await prisma.$transaction(async (tx) => {
    const existing = await tx.siteDocument.findUnique({
      where: { id: "site" },
    });
    if (existing && !replace) {
      console.log("Existing content preserved. No changes made.");
      return;
    }
    if (existing) {
      await tx.revision.create({
        data: {
          documentId: "site",
          entityType: "SiteDocument",
          snapshot: existing.content,
          actorId: "migration",
          note: "Archived draft before PostgreSQL activation",
        },
      });
      if (existing.publishedContent)
        await tx.revision.create({
          data: {
            documentId: "site",
            entityType: "SiteDocument",
            snapshot: existing.publishedContent,
            actorId: "migration",
            note: "Archived published content before PostgreSQL activation",
          },
        });
    }
    await tx.siteDocument.upsert({
      where: { id: "site" },
      update: {
        content,
        publishedContent: content,
        status: "published",
        publishedAt: new Date(),
      },
      create: {
        id: "site",
        content,
        publishedContent: content,
        status: "published",
        publishedAt: new Date(),
      },
    });
    await tx.revision.create({
      data: {
        documentId: "site",
        entityType: "SiteDocument",
        snapshot: content,
        actorId: "migration",
        note: "Imported current project content into PostgreSQL",
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: "migration",
        action: "storage.activate",
        entityType: "SiteDocument",
        entityId: "site",
        summary:
          "Imported current content; archived prior draft and publication",
      },
    });
    console.log(
      `Imported ${content.projects.length} projects; previous snapshots archived.`,
    );
  });
} finally {
  await prisma.$disconnect();
}
