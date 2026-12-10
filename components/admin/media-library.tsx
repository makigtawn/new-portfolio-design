"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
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
      const items = await listAdminMedia(query);
      setMedia(items);
    } catch {
      setError("Media could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listAdminMedia("")
      .then((items) => {
        if (active) setMedia(items);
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.altText ?? ""}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-3">
                  <p className="text-muted text-xs">
                    {Math.ceil(item.bytes / 1024)} KB · {item.mimeType}
                  </p>
                  <p
                    className={item.altText ? "text-sm" : "text-accent text-sm"}
                  >
                    {item.altText ?? "Missing alt text"}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void updateAlt(item)}
                  >
                    {item.altText ? "Edit alt text" : "Add alt text"}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
