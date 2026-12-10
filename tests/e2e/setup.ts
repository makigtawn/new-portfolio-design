import { PrismaClient } from "@prisma/client";
import seed from "../../content/site.json";
import { siteContentSchema } from "../../src/lib/content/schema";
export default async function setup() {
  const url = new URL(process.env.TEST_DATABASE_URL!);
  if (
    !["127.0.0.1", "localhost"].includes(url.hostname) ||
    url.pathname !== "/theme_test"
  )
    throw new Error("Unsafe test database");
  const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });
  try {
    const content = siteContentSchema.parse(seed);
    await db.siteDocument.upsert({
      where: { id: "site" },
      create: { id: "site", content, publishedContent: content },
      update: { content, publishedContent: content },
    });
  } finally {
    await db.$disconnect();
  }
}
