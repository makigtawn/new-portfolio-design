import { NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { parseJsonBody } from "@/src/lib/api/parse-json";
import { getPrisma } from "@/src/lib/db";

const patchMediaSchema = z.object({
  id: z.string().min(1),
  altText: z.string().trim().min(1).max(300),
  focalX: z.number().min(0).max(1).optional(),
  focalY: z.number().min(0).max(1).optional(),
});

const deleteMediaSchema = z.object({
  id: z.string().min(1),
});

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json(
      { media: [], error: "PostgreSQL is required for the media library." },
      { status: 503 },
    );
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim();
  try {
    const media = await getPrisma().media.findMany({
      where: search
        ? {
            OR: [
              { storageKey: { contains: search, mode: "insensitive" } },
              { altText: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      omit: { data: true },
    });
    return NextResponse.json({ media });
  } catch (error) {
    console.error("Portfolio media library read failed", error);
    return NextResponse.json(
      {
        media: [],
        error: "The media library could not reach PostgreSQL.",
      },
      { status: 503 },
    );
  }
}

export async function PATCH(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "PostgreSQL is required." },
      { status: 503 },
    );
  }
  const parsed = await parseJsonBody(request, patchMediaSchema, {
    validationErrorMessage: "Valid alt text is required.",
  });
  if (!parsed.ok) return parsed.response;

  const media = await getPrisma().media.update({
    omit: { data: true },
    where: { id: parsed.data.id },
    data: {
      altText: parsed.data.altText,
      focalX: parsed.data.focalX,
      focalY: parsed.data.focalY,
    },
  });
  return NextResponse.json({ media });
}

export async function DELETE(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "PostgreSQL is required." },
      { status: 503 },
    );
  }
  const parsed = await parseJsonBody(request, deleteMediaSchema, {
    validationErrorMessage: "A media id is required.",
  });
  if (!parsed.ok) return parsed.response;

  const media = await getPrisma().media.findUnique({
    where: { id: parsed.data.id },
  });
  if (!media) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }
  const documents = await getPrisma().siteDocument.findUnique({
    where: { id: "site" },
    select: { content: true, publishedContent: true },
  });
  const revisions = await getPrisma().revision.findMany({
    where: { documentId: "site" },
    select: { snapshot: true },
  });
  const serialized = JSON.stringify({ documents, revisions });
  if (serialized.includes(media.url)) {
    return NextResponse.json(
      {
        error:
          "This image is used by site content or a saved revision and cannot be deleted.",
      },
      { status: 409 },
    );
  }
  if (process.env.MEDIA_STORAGE_DIR) {
    await unlink(
      path.join(process.env.MEDIA_STORAGE_DIR, path.basename(media.storageKey)),
    ).catch(() => undefined);
  }
  await getPrisma().media.delete({ where: { id: media.id } });
  return NextResponse.json({ ok: true });
}
