import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPrisma } from "@/src/lib/db";

export const runtime = "nodejs";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (!/^[a-zA-Z0-9-]+\.(?:jpg|jpeg|png|webp|pdf)$/.test(filename))
    return new Response("Not found", { status: 404 });
  const mime = filename.endsWith(".pdf")
    ? "application/pdf"
    : filename.endsWith(".png")
      ? "image/png"
      : filename.endsWith(".webp")
        ? "image/webp"
        : "image/jpeg";
  try {
    if (process.env.DATABASE_URL) {
      const media = await getPrisma().media.findUnique({
        where: { storageKey: `uploads/${filename}` },
        select: { data: true, mimeType: true },
      });
      if (media?.data)
        return new Response(new Uint8Array(media.data), {
          headers: {
            "Content-Type": media.mimeType,
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
            ...(media.mimeType === "application/pdf"
              ? { "Content-Disposition": "inline" }
              : {}),
          },
        });
    }
    if (process.env.MEDIA_STORAGE_DIR) {
      const data = await readFile(
        path.join(process.env.MEDIA_STORAGE_DIR, filename),
      );
      return new Response(data, {
        headers: {
          "Content-Type": mime,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error("Media read failed", error);
      return new Response("Image temporarily unavailable", { status: 503 });
    }
  }
  return new Response("Not found", { status: 404 });
}
