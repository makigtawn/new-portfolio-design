import type { SiteContent } from "@/src/lib/content/schema";

export type MediaItem = {
  id: string;
  url: string;
  altText: string | null;
  bytes: number;
  mimeType: string;
  createdAt: string;
};

export type ApiResult<T> =
  { ok: true; data: T } | { ok: false; error: string; status: number };

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchStorageStatus(): Promise<{ database: boolean }> {
  try {
    const response = await fetch("/api/admin/storage");
    const result = await parseJsonSafe<{ database?: boolean }>(response);
    return { database: Boolean(result?.database) };
  } catch {
    return { database: false };
  }
}

export async function saveAdminContent(
  expectedContent: SiteContent,
  content: SiteContent,
): Promise<ApiResult<{ storage?: string }>> {
  const response = await fetch("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expectedContent, content }),
  });
  const result = await parseJsonSafe<{ error?: string; storage?: string }>(
    response,
  );
  if (!response.ok) {
    return {
      ok: false,
      error: result?.error ?? "Content could not be saved.",
      status: response.status,
    };
  }
  return { ok: true, data: { storage: result?.storage } };
}

export async function publishAdminContent(
  expectedContent: SiteContent,
  content: SiteContent,
): Promise<ApiResult<{ storage?: string }>> {
  const response = await fetch("/api/admin/publish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expectedContent, content }),
  });
  const result = await parseJsonSafe<{ error?: string; storage?: string }>(
    response,
  );
  if (!response.ok) {
    return {
      ok: false,
      error: result?.error ?? "Content could not be published.",
      status: response.status,
    };
  }
  return { ok: true, data: { storage: result?.storage } };
}

export async function loginAdmin(password: string): Promise<ApiResult<void>> {
  const response = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!response.ok) {
    const result = await parseJsonSafe<{ error?: string }>(response);
    return {
      ok: false,
      error:
        result?.error ?? "Unable to sign in. Check the password and try again.",
      status: response.status,
    };
  }
  return { ok: true, data: undefined };
}

export async function logoutAdmin(): Promise<void> {
  await fetch("/api/admin/logout", { method: "POST" });
}

export async function uploadAdminImage(
  file: File,
): Promise<ApiResult<{ path: string }>> {
  const form = new FormData();
  form.set("file", file);
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: form,
  });
  const result = await parseJsonSafe<{ path?: string; error?: string }>(
    response,
  );
  if (!response.ok || !result?.path) {
    return {
      ok: false,
      error: result?.error ?? "The image could not be uploaded.",
      status: response.status,
    };
  }
  return { ok: true, data: { path: result.path } };
}

export async function listAdminMedia(search: string): Promise<MediaItem[]> {
  const response = await fetch(
    `/api/admin/media?search=${encodeURIComponent(search)}`,
  );
  const result = await parseJsonSafe<{ media?: MediaItem[] }>(response);
  return result?.media ?? [];
}

export async function updateAdminMediaAlt(
  id: string,
  altText: string,
): Promise<ApiResult<void>> {
  const response = await fetch("/api/admin/media", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, altText }),
  });
  if (!response.ok) {
    const result = await parseJsonSafe<{ error?: string }>(response);
    return {
      ok: false,
      error: result?.error ?? "Alt text could not be saved.",
      status: response.status,
    };
  }
  return { ok: true, data: undefined };
}

export async function restoreAdminRevision(
  id: string,
): Promise<ApiResult<void>> {
  const response = await fetch("/api/admin/revisions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!response.ok) {
    const result = await parseJsonSafe<{ error?: string }>(response);
    return {
      ok: false,
      error: result?.error ?? "This revision could not be restored.",
      status: response.status,
    };
  }
  return { ok: true, data: undefined };
}

export async function exportAdminContent(): Promise<ApiResult<Blob>> {
  const response = await fetch("/api/admin/export");
  if (!response.ok) {
    return {
      ok: false,
      error: "Export could not be created.",
      status: response.status,
    };
  }
  return { ok: true, data: await response.blob() };
}

export type ImportChanges = {
  created: number;
  updated: number;
  removed: number;
};

export async function importAdminContent(
  content: unknown,
  dryRun: boolean,
): Promise<ApiResult<{ changes?: ImportChanges }>> {
  const response = await fetch("/api/admin/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, dryRun }),
  });
  const result = await parseJsonSafe<{
    error?: string;
    changes?: ImportChanges;
  }>(response);
  if (!response.ok) {
    return {
      ok: false,
      error: result?.error ?? "Import validation failed.",
      status: response.status,
    };
  }
  return { ok: true, data: { changes: result?.changes } };
}
