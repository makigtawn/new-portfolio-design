"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { uploadAdminImage } from "@/src/services/admin-api";

type ImageFieldProps = {
  id: string;
  label: string;
  src: string;
  alt: string;
  onChangeSrc: (value: string) => void;
  onChangeAlt: (value: string) => void;
  srcError?: string;
  altError?: string;
  allowDynamicRoute?: boolean;
};

export function ImageField({
  id,
  label,
  src,
  alt,
  onChangeSrc,
  onChangeAlt,
  srcError,
  altError,
  allowDynamicRoute = false,
}: ImageFieldProps) {
  const changeSrcRef = useRef(onChangeSrc);
  useEffect(() => {
    changeSrcRef.current = onChangeSrc;
  }, [onChangeSrc]);
  const inputRef = useRef<HTMLInputElement>(null);
  const statusId = useId();

  const [busy, setBusy] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    kind: "idle" | "success" | "error";
    message: string;
  }>({ kind: "idle", message: "" });
  const [localPreview, setLocalPreview] = useState<{
    remotePath: string;
    objectUrl: string;
  } | null>(null);
  const [failedPreviewSrc, setFailedPreviewSrc] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview.objectUrl);
    };
  }, [localPreview]);

  const previewSrc =
    localPreview && localPreview.remotePath === src
      ? localPreview.objectUrl
      : src;
  const isImageMissingOnServer =
    Boolean(previewSrc) && failedPreviewSrc === previewSrc;

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setUploadStatus({ kind: "idle", message: "" });
    setBusy(true);

    try {
      const result = await uploadAdminImage(file);
      if (!result.ok) {
        setUploadStatus({ kind: "error", message: result.error });
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      setLocalPreview((previous) => {
        if (previous) URL.revokeObjectURL(previous.objectUrl);
        return { remotePath: result.data.path, objectUrl };
      });
      setFailedPreviewSrc(null);
      changeSrcRef.current(result.data.path);
      setUploadStatus({
        kind: "success",
        message: `Uploaded to ${result.data.path}. Save the draft, then publish to update the website.`,
      });
    } catch {
      setUploadStatus({
        kind: "error",
        message: "The image could not be uploaded. Try again.",
      });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <fieldset className="border-line bg-wash/40 rounded-lg border p-4 sm:p-5">
      <legend className="px-1 text-sm font-medium">{label}</legend>

      <div className="mt-4 grid gap-5 md:grid-cols-[11rem_1fr] md:items-start">
        <div className="space-y-2.5">
          <div className="border-line bg-paper flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-md border">
            {previewSrc && !isImageMissingOnServer ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewSrc}
                alt={alt || `${label} preview`}
                onError={() => setFailedPreviewSrc(previewSrc)}
                onLoad={() => {
                  if (failedPreviewSrc === previewSrc) {
                    setFailedPreviewSrc(null);
                  }
                }}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="text-muted flex flex-col items-center gap-1.5 px-3 text-center text-xs">
                <ImageIcon aria-hidden="true" size={20} />
                <span>
                  {src.startsWith("/uploads/")
                    ? "Pending deployment"
                    : "No preview"}
                </span>
              </div>
            )}
          </div>
          <div>
            <input
              ref={inputRef}
              id={`${id}-file`}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label={`Upload image for ${label}`}
              tabIndex={-1}
              onChange={(event) =>
                void handleFileSelect(event.currentTarget.files?.[0])
              }
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="w-full"
            >
              <Upload aria-hidden="true" size={14} />
              {busy ? "Uploading…" : "Upload image"}
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <TextField
            id={`${id}-src`}
            label="Image path"
            type="text"
            value={src}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={
              allowDynamicRoute ? "/opengraph-image" : "/uploads/example.jpg"
            }
            error={srcError}
            onChange={(event) => {
              setFailedPreviewSrc(null);
              onChangeSrc(event.currentTarget.value);
            }}
          />

          <TextField
            id={`${id}-alt`}
            label="Alt text"
            type="text"
            value={alt}
            placeholder="Describe what this image shows for screen readers"
            error={altError}
            onChange={(event) => onChangeAlt(event.currentTarget.value)}
          />

          {uploadStatus.message ? (
            <p
              id={statusId}
              role={uploadStatus.kind === "error" ? "alert" : "status"}
              className={`text-xs leading-relaxed ${
                uploadStatus.kind === "error" ? "text-accent" : "text-muted"
              }`}
            >
              {uploadStatus.message}
            </p>
          ) : null}
        </div>
      </div>
    </fieldset>
  );
}
