import { NextResponse } from "next/server";
import { siteContentSchema } from "@/src/lib/content/schema";
import { getDraftSiteContent } from "@/src/lib/content/load";
import { saveDraft } from "@/src/lib/content/database";
import { z } from "zod";

const requestSchema = z.object({
  content: z.unknown(),
  dryRun: z.boolean().default(true),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const requestResult = requestSchema.safeParse(body);
  if (!requestResult.success)
    return NextResponse.json(
      { error: "Import must contain content and dryRun." },
      { status: 400 },
    );
  const contentResult = siteContentSchema.safeParse(requestResult.data.content);
  if (!contentResult.success)
    return NextResponse.json(
      {
        error: "The import failed validation.",
        details: contentResult.error.flatten(),
      },
      { status: 400 },
    );
  const current = await getDraftSiteContent();
  const currentProjects = new Set(
    current.projects.map((project) => project.slug),
  );
  const importedProjects = new Set(
    contentResult.data.projects.map((project) => project.slug),
  );
  const created = [...importedProjects].filter(
    (slug) => !currentProjects.has(slug),
  ).length;
  const removed = [...currentProjects].filter(
    (slug) => !importedProjects.has(slug),
  ).length;
  const updated = [...importedProjects].filter((slug) =>
    currentProjects.has(slug),
  ).length;
  if (!requestResult.data.dryRun) {
    if (!process.env.DATABASE_URL)
      return NextResponse.json(
        { error: "PostgreSQL is required for imports." },
        { status: 503 },
      );
    await saveDraft(contentResult.data);
  }
  return NextResponse.json({
    ok: true,
    dryRun: requestResult.data.dryRun,
    changes: { created, updated, removed },
  });
}
