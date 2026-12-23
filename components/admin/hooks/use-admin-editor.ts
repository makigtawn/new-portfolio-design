"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { assertThemePublishable } from "@/src/lib/theme/contrast";
import { useRouter } from "next/navigation";
import { useUnsavedChangesGuard } from "@/src/hooks/use-unsaved-changes-guard";
import {
  areSiteContentsEqual,
  normalizeSiteContentForSave,
  validateSiteContentWithSections,
  type AdminSectionId,
  type ValidationIssue,
} from "@/src/lib/admin/content-helpers";
import type { SiteContent } from "@/src/lib/content/schema";
import {
  fetchStorageStatus,
  createAdminPreview,
  logoutAdmin,
  publishAdminContent,
  saveAdminContent,
} from "@/src/services/admin-api";

export const EMPTY_ERROR_COUNTS: Record<AdminSectionId, number> = {
  projects: 0,
  pages: 0,
  experience: 0,
  services: 0,
  profile: 0,
  settings: 0,
  theme: 0,
};

export type EditorStatus = {
  kind: "idle" | "saved" | "published" | "error";
  message: string;
};

/**
 * Manages admin draft state, section navigation, validation, autosave,
 * publish/discard/logout actions, and keyboard shortcuts.
 */
export function useAdminEditor(
  initialContent: SiteContent,
  initialPublishedContent: SiteContent = initialContent,
) {
  const router = useRouter();
  const [publishedContent, setPublishedContent] = useState(
    initialPublishedContent,
  );
  const requestInFlight = useRef(false);
  const [baseContent, setBaseContent] = useState<SiteContent>(initialContent);
  const [draft, setDraft] = useState<SiteContent>(initialContent);
  const [activeSection, setActiveSection] =
    useState<AdminSectionId>("projects");
  const [status, setStatus] = useState<EditorStatus>({
    kind: "idle",
    message: "",
  });
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>(
    [],
  );
  const [errorsByPath, setErrorsByPath] = useState<Record<string, string>>({});
  const [errorCounts, setErrorCounts] =
    useState<Record<AdminSectionId, number>>(EMPTY_ERROR_COUNTS);
  const [saving, setSaving] = useState(false);
  const [databaseBacked, setDatabaseBacked] = useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  const dirty = useMemo(
    () => !areSiteContentsEqual(draft, baseContent),
    [draft, baseContent],
  );

  const savedSlugs = useMemo(
    () => new Set(baseContent.projects.map((project) => project.slug)),
    [baseContent.projects],
  );

  useUnsavedChangesGuard(dirty);

  useEffect(() => {
    if (status.kind !== "published") return;
    const timer = window.setTimeout(() => {
      setStatus((current) =>
        current === status ? { kind: "idle", message: "" } : current,
      );
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const clearValidationState = useCallback(() => {
    setValidationIssues([]);
    setErrorsByPath({});
    setErrorCounts(EMPTY_ERROR_COUNTS);
  }, []);

  const updateDraft = useCallback(
    (updater: (current: SiteContent) => SiteContent) => {
      setDraft((current) => updater(current));
      setStatus({ kind: "idle", message: "" });
      clearValidationState();
    },
    [clearValidationState],
  );

  useEffect(() => {
    let active = true;
    void fetchStorageStatus().then((result) => {
      if (!active) return;
      setDatabaseBacked(result.database);
      if (!result.database) {
        setStatus({
          kind: "error",
          message:
            result.error ??
            "PostgreSQL is unavailable. Saving and publishing are disabled.",
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const applyValidationFailure = useCallback(
    (
      validation: Extract<
        ReturnType<typeof validateSiteContentWithSections>,
        { success: false }
      >,
      message: string,
    ) => {
      setValidationIssues(validation.issues);
      setErrorsByPath(validation.byPath);
      setErrorCounts(validation.countsBySection);
      if (validation.issues[0]) {
        setActiveSection(validation.issues[0].section);
      }
      setStatus({ kind: "error", message });
    },
    [],
  );

  const saveContent = useCallback(async () => {
    if (requestInFlight.current) return;
    setStatus({ kind: "idle", message: "" });
    const validation = validateSiteContentWithSections(draft);
    if (!validation.success) {
      applyValidationFailure(
        validation,
        "Some fields need attention before saving.",
      );
      return;
    }

    clearValidationState();
    requestInFlight.current = true;
    setSaving(true);

    try {
      const payloadContent = normalizeSiteContentForSave(validation.data);
      const result = await saveAdminContent(baseContent, payloadContent);
      if (!result.ok) {
        setStatus({ kind: "error", message: result.error });
        return;
      }
      setBaseContent(payloadContent);
      setDraft((current) =>
        areSiteContentsEqual(current, draft) ? payloadContent : current,
      );
      setStatus({
        kind: "saved",
        message:
          result.data.storage === "postgresql"
            ? "Draft saved. Publish it when you are ready."
            : "Draft saved. Publish when ready.",
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Content could not be saved. Check your connection and try again.",
      });
    } finally {
      requestInFlight.current = false;
      setSaving(false);
    }
  }, [applyValidationFailure, baseContent, clearValidationState, draft]);

  const publishContent = useCallback(async () => {
    if (requestInFlight.current) return;
    const validation = validateSiteContentWithSections(draft);
    if (!validation.success) {
      applyValidationFailure(
        validation,
        "Fix validation issues before publishing.",
      );
      return;
    }

    try {
      assertThemePublishable(validation.data.theme);
    } catch (error) {
      setActiveSection("theme");
      setStatus({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Theme contrast validation failed.",
      });
      return;
    }
    clearValidationState();
    requestInFlight.current = true;
    setSaving(true);
    try {
      const published = normalizeSiteContentForSave(validation.data);
      const result = await publishAdminContent(baseContent, published);
      if (!result.ok) {
        setStatus({ kind: "error", message: result.error });
        return;
      }
      setPublishedContent(published);
      setBaseContent(published);
      setDraft((current) =>
        areSiteContentsEqual(current, draft) ? published : current,
      );
      setStatus({
        kind: "published",
        message: "published",
      });
    } catch {
      setStatus({
        kind: "error",
        message: "Content could not be published.",
      });
    } finally {
      requestInFlight.current = false;
      setSaving(false);
    }
  }, [applyValidationFailure, baseContent, clearValidationState, draft]);

  const previewContent = useCallback(async () => {
    if (dirty) {
      setStatus({
        kind: "error",
        message: "Save the draft before opening the public preview.",
      });
      return;
    }
    const previewWindow = window.open("about:blank", "portfolio-preview");
    const result = await createAdminPreview();
    if (!result.ok) {
      previewWindow?.close();
      setStatus({ kind: "error", message: result.error });
      return;
    }
    if (previewWindow) previewWindow.location.href = result.data.url;
    else window.location.assign(result.data.url);
  }, [dirty]);

  useEffect(() => {
    if (
      !dirty ||
      !databaseBacked ||
      saving ||
      activeSection === "theme" ||
      status.kind === "error"
    )
      return;
    // Theme experiments remain unsaved until the administrator explicitly saves.
    const appearanceOf = (value: SiteContent) => ({
      theme: value.theme,
      logo: value.profile.logo,
      heroImage: value.hero.image,
      sections: value.sections,
      navigation: value.navigation,
    });
    if (
      JSON.stringify(appearanceOf(draft)) !==
      JSON.stringify(appearanceOf(baseContent))
    )
      return;
    const timeout = window.setTimeout(() => {
      void saveContent();
    }, 3000);
    return () => window.clearTimeout(timeout);
  }, [
    databaseBacked,
    dirty,
    saveContent,
    saving,
    draft,
    baseContent,
    activeSection,
    status.kind,
  ]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveContent();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [saveContent]);

  const logout = useCallback(async () => {
    if (
      dirty &&
      !window.confirm("You have unsaved edits. Sign out and discard them?")
    ) {
      return;
    }
    await logoutAdmin();
    router.replace("/admin/login");
    router.refresh();
  }, [dirty, router]);

  const clearCommentNotice = useCallback(() => {
    updateDraft((current) => {
      const next = { ...current };
      delete next._comment;
      return next;
    });
  }, [updateDraft]);

  const handleDiscardConfirm = useCallback(() => {
    setDraft(baseContent);
    setStatus({ kind: "idle", message: "" });
    clearValidationState();
    setDiscardDialogOpen(false);
  }, [baseContent, clearValidationState]);

  return {
    hasUnpublishedChanges: !areSiteContentsEqual(draft, publishedContent),
    baseContent,
    draft,
    activeSection,
    setActiveSection,
    status,
    validationIssues,
    errorsByPath,
    errorCounts,
    saving,
    databaseBacked,
    dirty,
    savedSlugs,
    discardDialogOpen,
    setDiscardDialogOpen,
    updateDraft,
    saveContent,
    publishContent,
    previewContent,
    logout,
    clearCommentNotice,
    handleDiscardConfirm,
  };
}
