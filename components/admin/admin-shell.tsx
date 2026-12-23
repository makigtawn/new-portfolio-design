"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Menu, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminCommandPalette } from "@/components/admin/shell/admin-command-palette";
import {
  AdminNavList,
  AdminUtilityFooter,
} from "@/components/admin/shell/admin-nav";
import { AdminStatusBanners } from "@/components/admin/shell/admin-status-banners";
import { useDialog } from "@/src/hooks/use-dialog";
import {
  ADMIN_SECTIONS,
  type AdminSectionId,
  type ValidationIssue,
} from "@/src/lib/admin/content-helpers";
import { cn } from "@/src/lib/utils";

type AdminShellProps = {
  ownerName: string;
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  counts: {
    projects: number;
    pages: number;
    experience: number;
    services: number;
  };
  errorCounts: Record<AdminSectionId, number>;
  dirty: boolean;
  hasUnpublishedChanges: boolean;
  saving: boolean;
  databaseBacked: boolean;
  status: { kind: "idle" | "saved" | "published" | "error"; message: string };
  validationIssues: ValidationIssue[];
  onSave: () => void;
  onPublish: () => void;
  onPreview: () => void;
  onRequestDiscard: () => void;
  onLogout: () => void;
  children: React.ReactNode;
};

export function AdminShell({
  ownerName,
  activeSection,
  onSelectSection,
  counts,
  errorCounts,
  dirty,
  hasUnpublishedChanges,
  saving,
  databaseBacked,
  status,
  validationIssues,
  onSave,
  onPublish,
  onPreview,
  onRequestDiscard,
  onLogout,
  children,
}: AdminShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const drawerRef = useDialog({ open: drawerOpen, onClose: closeDrawer });

  const activeMeta =
    ADMIN_SECTIONS.find((section) => section.id === activeSection) ??
    ADMIN_SECTIONS[0];

  useEffect(() => {
    const desktopMedia = window.matchMedia("(min-width: 64rem)");
    const handleBreakpoint = () => {
      if (desktopMedia.matches) setDrawerOpen(false);
    };
    desktopMedia.addEventListener("change", handleBreakpoint);
    return () => desktopMedia.removeEventListener("change", handleBreakpoint);
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <div className="bg-paper text-ink min-h-svh">
      {/* Mobile Header */}
      <header className="border-line bg-paper/95 sticky top-0 z-30 border-b backdrop-blur-xs lg:hidden">
        <div className="mx-auto flex w-[min(calc(100%-2rem),75rem)] items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Open admin menu"
              aria-controls="admin-nav-drawer"
              aria-expanded={drawerOpen}
              onClick={openDrawer}
              className="border-control-line hover:bg-wash inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border px-2.5 text-sm"
            >
              <Menu aria-hidden="true" size={18} />
            </button>
            <div className="min-w-0">
              <p className="eyebrow truncate">Admin</p>
              <p className="truncate text-sm font-medium">{activeMeta.label}</p>
            </div>
          </div>
          <span
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium",
              dirty
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-line bg-wash/60 text-muted",
            )}
          >
            {saving
              ? "Saving…"
              : dirty
                ? "Unsaved"
                : hasUnpublishedChanges
                  ? "Draft ready"
                  : "Published"}
          </span>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        id="admin-nav-drawer"
        ref={drawerRef}
        closedby="any"
        aria-label="Admin navigation"
        className="border-line bg-paper text-ink m-0 h-dvh max-h-dvh w-[min(85vw,19rem)] max-w-none border-r p-5 shadow-2xl"
      >
        <div className="flex h-full flex-col justify-between gap-6">
          <div>
            <div className="border-line mb-5 flex items-center justify-between border-b pb-4">
              <div>
                <p className="eyebrow">Portfolio Admin</p>
                <p className="mt-1 text-sm font-medium">{ownerName}</p>
              </div>
              <button
                type="button"
                autoFocus
                aria-label="Close navigation menu"
                onClick={closeDrawer}
                className="text-muted hover:bg-wash hover:text-ink inline-flex min-h-11 min-w-11 items-center justify-center rounded-md"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <nav aria-label="Mobile admin sections">
              <AdminNavList
                activeSection={activeSection}
                counts={counts}
                errorCounts={errorCounts}
                onSelect={(section) => {
                  onSelectSection(section);
                  closeDrawer();
                }}
              />
            </nav>
          </div>
          <AdminUtilityFooter
            onNavigatePublic={closeDrawer}
            onLogout={() => {
              closeDrawer();
              onLogout();
            }}
          />
        </div>
      </dialog>

      <div className="mx-auto max-w-7xl lg:grid lg:min-h-svh lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        {/* Desktop Sidebar */}
        <aside className="border-line bg-wash/35 hidden border-r lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-between lg:p-5">
          <div>
            <div className="border-line mb-6 border-b pb-4">
              <p className="eyebrow">Portfolio Admin</p>
              <p className="mt-1.5 truncate text-base font-medium tracking-tight">
                {ownerName}
              </p>
            </div>
            <nav aria-label="Admin sections">
              <AdminNavList
                activeSection={activeSection}
                counts={counts}
                errorCounts={errorCounts}
                onSelect={onSelectSection}
              />
            </nav>
          </div>
          <AdminUtilityFooter onLogout={onLogout} />
        </aside>

        {/* Main Workspace */}
        <main
          id="main-content"
          className="min-w-0 px-4 py-6 sm:px-8 sm:py-8 lg:px-10"
        >
          {/* Desktop Top Workspace Bar */}
          <div className="border-line flex flex-wrap items-start justify-between gap-4 border-b pb-6">
            <div className="min-w-0">
              <p className="eyebrow">Workspace / {activeMeta.label}</p>
              <h1 className="mt-2 text-3xl font-normal tracking-[-0.05em] sm:text-4xl">
                {activeMeta.label}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium",
                  dirty
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-line bg-wash/60 text-muted",
                )}
              >
                {saving
                  ? "Saving…"
                  : dirty
                    ? "Unsaved edits"
                    : hasUnpublishedChanges
                      ? "Draft ready to publish"
                      : "Published site is up to date"}
              </span>
              {dirty ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onRequestDiscard}
                  disabled={saving}
                >
                  <RotateCcw aria-hidden="true" size={14} />
                  Discard
                </Button>
              ) : null}
              <Button
                type="button"
                onClick={onSave}
                disabled={saving || !dirty || !databaseBacked}
              >
                {saving ? "Saving…" : "Save draft"}
              </Button>
              <Button
                type="button"
                onClick={onPreview}
                disabled={saving || dirty || !databaseBacked}
                variant="outline"
                title={dirty ? "Save the draft before previewing" : undefined}
              >
                <Eye aria-hidden="true" size={14} />
                Preview draft
              </Button>
              <Button
                type="button"
                onClick={onPublish}
                disabled={saving || !databaseBacked}
                variant="outline"
              >
                Publish changes
              </Button>
            </div>
          </div>


          <AdminStatusBanners
            status={status}
            validationIssues={validationIssues}
            onSelectSection={onSelectSection}
          />

          <div className="mt-8 pb-16">{children}</div>
        </main>
      </div>

      <AdminCommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSelectSection={onSelectSection}
      />
    </div>
  );
}
