"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Trash2 } from "lucide-react";
import {
  deleteAdminMedia,
  listAdminMedia,
  updateAdminMediaAlt,
  type MediaItem,
} from "@/src/services/admin-api";

export function MediaLibrary() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMedia = useCallback(async (query: string) => {
    setLoading(true);
    setError("");
    try {
      const result = await listAdminMedia(query);
      if (!result.ok) {
        setError(result.error);
        setMedia([]);
        return;
      }
      setMedia(result.data.media);
    } catch {
      setError("Media could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listAdminMedia("")
      .then((result) => {
        if (!active) return;
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setMedia(result.data.media);
      })
      .catch(() => {
        if (active) setError("Media could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateAlt(item: MediaItem) {
    const altText = window.prompt(
      "Describe this image for screen readers.",
      item.altText ?? "",
    );
    if (!altText?.trim()) return;
    const result = await updateAdminMediaAlt(item.id, altText);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMedia((current) =>
      current.map((entry) =>
        entry.id === item.id ? { ...entry, altText } : entry,
      ),
    );
  }

  async function remove(item: MediaItem) {
    if (!window.confirm("Delete this asset? It cannot be restored.")) return;
    const result = await deleteAdminMedia(item.id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMedia((current) => current.filter((entry) => entry.id !== item.id));
  }

  return (
    <main className="bg-paper text-ink min-h-svh px-5 py-10 md:px-10">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow">Portfolio Admin / Assets</p>
        <h1 className="mt-3 text-4xl tracking-[-0.05em]">Media library</h1>
        <div className="mt-8 flex flex-wrap gap-2">
          <input
            aria-label="Search media"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void fetchMedia(search);
            }}
            placeholder="Search filename or alt text"
            className="field-control max-w-sm text-sm"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => void fetchMedia(search)}
          >
            Search
          </Button>
        </div>
        {error ? (
          <p role="alert" className="text-accent mt-4 text-sm">
            {error}
          </p>
        ) : null}
        {loading ? (
          <p className="text-muted mt-10 text-sm">Loading media…</p>
        ) : media.length === 0 ? (
          <p className="border-line text-muted mt-10 rounded-lg border p-6 text-sm">
            No media has been uploaded yet.
          </p>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {media.map((item) => (
              <article
                key={item.id}
                className="border-line overflow-hidden rounded-lg border"
              >
                <div className="bg-wash aspect-square">
                  {item.mimeType.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.altText ?? ""}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-muted flex h-full flex-col items-center justify-center gap-2">
                      <FileText aria-hidden="true" size={32} />
                      <span className="text-xs">PDF document</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2 p-3">
                  <p className="text-muted text-xs">
                    {Math.ceil(item.bytes / 1024)} KB · {item.mimeType}
                  </p>
                  <p
                    className={item.altText ? "text-sm" : "text-accent text-sm"}
                  >
                    {item.mimeType.startsWith("image/")
                      ? (item.altText ?? "Missing alt text")
                      : item.url.split("/").at(-1)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.mimeType.startsWith("image/") ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void updateAlt(item)}
                      >
                        {item.altText ? "Edit alt text" : "Add alt text"}
                      </Button>
                    ) : (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="border-control-line inline-flex min-h-9 items-center rounded-md border px-3 text-xs font-medium"
                      >
                        Open file
                      </a>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label="Delete asset"
                      onClick={() => void remove(item)}
                    >
                      <Trash2 aria-hidden="true" size={14} />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
