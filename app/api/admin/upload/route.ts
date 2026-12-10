import { NextResponse } from "next/server";
import {
  detectImageFormat,
  IMAGE_SIGNATURES,
  MAX_UPLOAD_BYTES,
  processAndStoreImage,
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
    return NextResponse.json(
      { error: "Choose a JPEG, PNG, or WebP image to upload." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Choose an image file to upload." },
      { status: 400 },
    );
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Images must be smaller than 2 MB." },
      { status: 413 },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageFormat(bytes);
  if (!detected || file.type !== IMAGE_SIGNATURES[detected].mime) {
    return NextResponse.json(
      { error: "The file must be a valid JPEG, PNG, or WebP image." },
      { status: 415 },
    );
  }

  try {
    const stored = await processAndStoreImage(file, bytes, detected);
    return NextResponse.json({
      ok: true,
      path: stored.path,
      mediaId: stored.mediaId,
    });
  } catch (error) {
    console.error("Portfolio image upload failed", error);
    return NextResponse.json(
      {
        error:
          "The image could not be saved. Check the server configuration and try again.",
      },
      { status: 502 },
    );
  }
}
