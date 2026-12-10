import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJsonBody } from "@/src/lib/api/parse-json";
import { listRevisions, revertRevision } from "@/src/lib/content/database";

const revertSchema = z.object({ id: z.string().min(1) });

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ revisions: [] });
  const revisions = await listRevisions();
  return NextResponse.json({ revisions });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "PostgreSQL is required." },
      { status: 503 },
    );
  }
  const parsed = await parseJsonBody(request, revertSchema, {
    validationErrorMessage: "A revision id is required.",
  });
  if (!parsed.ok) return parsed.response;

  try {
    await revertRevision(parsed.data.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Revision could not be restored." },
      { status: 404 },
    );
  }
}
