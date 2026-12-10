import { cache } from "react";
import { type SiteContent } from "./schema";
import { getDatabaseContent } from "./database";
import { draftMode } from "next/headers";

// React cache deduplicates within a server render, never across requests.
const readContent = cache(getDatabaseContent);

export async function getPublishedSiteContent(
  options: { allowPreview?: boolean } = {},
): Promise<SiteContent> {
  const preview =
    options.allowPreview === false ? false : (await draftMode()).isEnabled;
  const content = await readContent(preview ? "draft" : "published");
  if (!content)
    throw new Error(
      "No portfolio content in PostgreSQL. Run npm run db:seed first.",
    );
  return content;
}

export async function getDraftSiteContent(): Promise<SiteContent> {
  const content = await readContent("draft");
  if (!content)
    throw new Error(
      "No portfolio draft in PostgreSQL. Run npm run db:seed first.",
    );
  return content;
}
