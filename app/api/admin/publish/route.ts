import { revalidatePath } from "next/cache";
import { ThemeContrastError } from "@/src/lib/theme/contrast";
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJsonBody } from "@/src/lib/api/parse-json";
import { Prisma } from "@prisma/client";
import { ContentConflictError, publishDraft } from "@/src/lib/content/database";
import { siteContentSchema } from "@/src/lib/content/schema";

const requestSchema = z.object({
  content: siteContentSchema,
  expectedContent: siteContentSchema,
  note: z.string().trim().max(240).optional(),
});

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "PostgreSQL is required for publishing." },
      { status: 503 },
    );
  }

  const parsed = await parseJsonBody(request, requestSchema, {
    invalidJsonMessage: "Invalid JSON.",
    validationErrorMessage: "The content did not pass validation.",
    includeDetails: true,
  });
  if (!parsed.ok) return parsed.response;

  try {
    await publishDraft(
      parsed.data.content,
      "admin",
      parsed.data.note,
      parsed.data.expectedContent,
    );
    revalidatePath("/", "layout");
    revalidatePath("/pages/[slug]", "page");
    revalidatePath("/work/[slug]", "page");
    revalidatePath("/sitemap.xml", "page");
    return NextResponse.json({ ok: true, storage: "postgresql" });
  } catch (error) {
    if (
      error instanceof ContentConflictError ||
      (error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034")
    )
      return NextResponse.json(
        {
          error:
            "The draft changed since you loaded it. Reload the latest draft before publishing again.",
        },
        { status: 409 },
      );
    if (error instanceof ThemeContrastError)
      return NextResponse.json(
        { error: error.message, details: error.failures },
        { status: 422 },
      );
    console.error("Portfolio publish failed", error);
    return NextResponse.json(
      { error: "Publishing failed. Your draft is retained; please try again." },
      { status: 503 },
    );
  }
}
