import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getPrisma } from "@/src/lib/db";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export const IMAGE_SIGNATURES = {
  jpeg: { mime: "image/jpeg", extension: "jpg" },
  png: { mime: "image/png", extension: "png" },
  webp: { mime: "image/webp", extension: "webp" },
} as const;

export type ImageFormat = keyof typeof IMAGE_SIGNATURES;

const RESPONSIVE_WIDTHS = [480, 768, 1200, 1920] as const;

/**
 * Inspects file magic bytes to verify the image format matches JPEG, PNG, or WebP.
 */
export function detectImageFormat(bytes: Uint8Array): ImageFormat | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "jpeg";
  }
  const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (
    bytes.length >= 8 &&
    pngSignature.every((byte, index) => bytes[index] === byte)
  ) {
    return "png";
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

/**
 * Sanitizes an uploaded image (stripping EXIF metadata and normalizing rotation),
 * generates responsive WebP variants when stored locally, and records metadata
 * in PostgreSQL when `DATABASE_URL` is configured.
 */
export async function processAndStoreImage(
  file: File,
  bytes: Uint8Array,
  format: ImageFormat,
): Promise<{ path: string; mediaId?: string }> {
  if (!process.env.DATABASE_URL)
    throw new Error("PostgreSQL is required for uploads.");
  const { mime, extension } = IMAGE_SIGNATURES[format];
  const publicPath = `/uploads/${randomUUID()}.${extension}`;
  const storageDirectory = process.env.MEDIA_STORAGE_DIR;

  const image = sharp(bytes, { failOn: "error", limitInputPixels: 40000000 });
  // Sharp strips metadata by default when re-encoding; rotate normalizes EXIF orientation.
  const sanitized = await image.rotate().toBuffer();
  const metadata = await sharp(sanitized).metadata();
  const blurBuffer = await sharp(sanitized)
    .resize({ width: 16, withoutEnlargement: true })
    .webp({ quality: 45 })
    .toBuffer();
  const blurDataUrl = `data:image/webp;base64,${blurBuffer.toString("base64")}`;

  const variants: Record<string, string> = {};
  if (storageDirectory) {
    await mkdir(storageDirectory, { recursive: true });
    await writeFile(
      path.join(storageDirectory, path.basename(publicPath)),
      sanitized,
      { flag: "wx" },
    );
    const baseName = path.basename(publicPath, path.extname(publicPath));
    for (const width of RESPONSIVE_WIDTHS) {
      const resized = await sharp(sanitized)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      const variantName = `${baseName}-${width}.webp`;
      await writeFile(path.join(storageDirectory, variantName), resized, {
        flag: "wx",
      });
      variants[String(width)] = `/uploads/${variantName}`;
    }
  }

  const media = await getPrisma().media.create({
    data: {
      data: new Uint8Array(sanitized),
      storageKey: publicPath.slice(1),
      url: publicPath,
      width: metadata.width,
      height: metadata.height,
      mimeType: mime,
      bytes: file.size,
      variants,
      blurDataUrl,
    },
  });

  return { path: publicPath, mediaId: media.id };
}

export function isPdf(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    String.fromCharCode(...bytes.subarray(0, 5)) === "%PDF-"
  );
}

export async function processAndStoreDocument(
  file: File,
  bytes: Uint8Array,
): Promise<{ path: string; mediaId: string }> {
  if (!process.env.DATABASE_URL)
    throw new Error("PostgreSQL is required for uploads.");
  if (file.type !== "application/pdf" || !isPdf(bytes))
    throw new Error("The file must be a valid PDF document.");
  const publicPath = `/uploads/${randomUUID()}.pdf`;
  if (process.env.MEDIA_STORAGE_DIR) {
    await mkdir(process.env.MEDIA_STORAGE_DIR, { recursive: true });
    await writeFile(
      path.join(process.env.MEDIA_STORAGE_DIR, path.basename(publicPath)),
      bytes,
      { flag: "wx" },
    );
  }
  const media = await getPrisma().media.create({
    data: {
      data: Buffer.from(bytes),
      storageKey: publicPath.slice(1),
      url: publicPath,
      mimeType: "application/pdf",
      bytes: file.size,
    },
  });
  return { path: publicPath, mediaId: media.id };
}
