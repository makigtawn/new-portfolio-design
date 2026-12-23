import { NextResponse } from "next/server";
import {
  isPdf,
  MAX_DOCUMENT_BYTES,
  processAndStoreDocument,
} from "@/src/lib/media/upload";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json(
      { error: "PostgreSQL is required for uploads." },
      { status: 503 },
    );
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Choose a PDF file." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ error: "Choose a PDF file." }, { status: 400 });
  if (!file.size || file.size > MAX_DOCUMENT_BYTES)
    return NextResponse.json(
      { error: "PDF files must be smaller than 10 MB." },
      { status: 413 },
    );
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isPdf(bytes) || file.type !== "application/pdf")
    return NextResponse.json(
      { error: "The file must be a valid PDF document." },
      { status: 415 },
    );
  try {
    const stored = await processAndStoreDocument(file, bytes);
    return NextResponse.json({
      ok: true,
      path: stored.path,
      mediaId: stored.mediaId,
    });
  } catch (error) {
    console.error("Portfolio document upload failed", error);
    return NextResponse.json(
      { error: "The document could not be saved. Try again." },
      { status: 502 },
    );
  }
}
