import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJsonBody } from "@/src/lib/api/parse-json";
import { Prisma } from "@prisma/client";
import { saveDraft, ContentConflictError } from "@/src/lib/content/database";
import { siteContentSchema } from "@/src/lib/content/schema";

export const runtime = "nodejs";

const saveRequestSchema = z.object({
  expectedContent: siteContentSchema,
  content: siteContentSchema,
});

export async function PUT(request: Request) {
  const parsed = await parseJsonBody(request, saveRequestSchema, {
    invalidJsonMessage: "The content request must be valid JSON.",
    validationErrorMessage: "The content did not pass validation.",
    includeDetails: true,
  });
  if (!parsed.ok) return parsed.response;

  try {
    if (!process.env.DATABASE_URL)
      return NextResponse.json(
        { error: "PostgreSQL is not configured." },
        { status: 503 },
      );
    await saveDraft(parsed.data.content, "admin", parsed.data.expectedContent);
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
            "The draft changed since you loaded it. Reload the latest draft before saving again.",
        },
        { status: 409 },
      );
    console.error("Portfolio content save failed", error);
    return NextResponse.json(
      {
        error:
          "Content could not be saved. Check the server configuration and try again.",
      },
      { status: 502 },
    );
  }
}
