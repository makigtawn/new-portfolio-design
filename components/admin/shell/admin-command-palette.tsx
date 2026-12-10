"use client";

import Link from "next/link";
import {
  ADMIN_SECTIONS,
  type AdminSectionId,
} from "@/src/lib/admin/content-helpers";

type AdminCommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  onSelectSection: (section: AdminSectionId) => void;
};

export function AdminCommandPalette({
  open,
  onClose,
  onSelectSection,
}: AdminCommandPaletteProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-[15vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Admin command palette"
      onClick={onClose}
    >
      <div
        className="bg-paper border-line w-full max-w-lg rounded-lg border p-4 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="text-muted px-2 pb-3 text-xs tracking-[0.14em] uppercase">
          Go to
        </p>
        <div className="grid gap-1">
          {ADMIN_SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              className="hover:bg-wash min-h-11 rounded px-3 text-left text-sm"
              onClick={() => {
                onSelectSection(section.id);
                onClose();
              }}
            >
              {section.label}
            </button>
          ))}
          <Link
            href="/admin/media"
            className="hover:bg-wash flex min-h-11 items-center rounded px-3 text-sm"
            onClick={onClose}
          >
            Media library
          </Link>
          <Link
            href="/admin/revisions"
            className="hover:bg-wash flex min-h-11 items-center rounded px-3 text-sm"
            onClick={onClose}
          >
            Revision history
          </Link>
        </div>
      </div>
    </div>
  );
}
