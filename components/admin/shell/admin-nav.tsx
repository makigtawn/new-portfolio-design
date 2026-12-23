"use client";

import Link from "next/link";
import {
  Briefcase,
  ExternalLink,
  Files,
  FolderKanban,
  LogOut,
  Palette,
  RotateCcw,
  Settings,
  User,
  Wrench,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ADMIN_SECTIONS,
  type AdminSectionId,
} from "@/src/lib/admin/content-helpers";
import { cn } from "@/src/lib/utils";

const SECTION_ICONS: Record<
  AdminSectionId,
  React.ComponentType<{
    size?: number;
    className?: string;
    "aria-hidden"?: boolean;
  }>
> = {
  projects: FolderKanban,
  pages: Files,
  experience: Briefcase,
  services: Wrench,
  profile: User,
  settings: Settings,
  theme: Palette,
};

export function AdminNavList({
  activeSection,
  counts,
  errorCounts,
  onSelect,
}: {
  activeSection: AdminSectionId;
  counts: {
    projects: number;
    pages: number;
    experience: number;
    services: number;
  };
  errorCounts: Record<AdminSectionId, number>;
  onSelect: (section: AdminSectionId) => void;
}) {
  function getBadgeText(id: AdminSectionId): string | null {
    if (id === "projects") return String(counts.projects);
    if (id === "pages") return String(counts.pages);
    if (id === "experience") return String(counts.experience);
    if (id === "services") return String(counts.services);
    return null;
  }

  return (
    <ul className="space-y-1">
      {ADMIN_SECTIONS.map((section) => {
        const Icon = SECTION_ICONS[section.id];
        const isCurrent = activeSection === section.id;
        const badge = getBadgeText(section.id);
        const errorCount = errorCounts[section.id] ?? 0;
        return (
          <li key={section.id}>
            <button
              type="button"
              aria-current={isCurrent ? "page" : undefined}
              title={section.description}
              onClick={() => onSelect(section.id)}
              className={cn(
                "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
                isCurrent
                  ? "bg-ink text-paper font-medium"
                  : "text-muted hover:bg-wash hover:text-ink",
              )}
            >
              <Icon aria-hidden={true} size={16} className="shrink-0" />
              <span className="flex-1 truncate">{section.label}</span>
              {errorCount > 0 ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] font-medium",
                    isCurrent
                      ? "bg-accent text-paper"
                      : "bg-accent/15 text-accent",
                  )}
                  title={`${errorCount} validation issue${errorCount === 1 ? "" : "s"}`}
                >
                  !
                </span>
              ) : badge ? (
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    isCurrent ? "text-paper/80" : "text-muted",
                  )}
                >
                  {badge}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function AdminUtilityFooter({
  onNavigatePublic,
  onLogout,
}: {
  onNavigatePublic?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="border-line space-y-2 border-t pt-4">
      <Link
        href="/"
        target="_blank"
        rel="noreferrer"
        onClick={() => onNavigatePublic?.()}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "min-h-11 w-full justify-between px-3 text-sm",
        )}
      >
        <span>Preview public site</span>
        <ExternalLink aria-hidden="true" size={14} />
      </Link>
      <Link
        href="/admin/revisions"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "min-h-11 w-full justify-start px-3 text-sm",
        )}
      >
        <RotateCcw aria-hidden="true" size={14} />
        <span>Revision history</span>
      </Link>
      <Link
        href="/admin/media"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "min-h-11 w-full justify-start px-3 text-sm",
        )}
      >
        <span>Media library</span>
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onLogout}
        className="text-muted hover:text-ink min-h-11 w-full justify-start px-3 text-sm"
      >
        <LogOut aria-hidden="true" size={14} />
        <span>Sign out</span>
      </Button>
    </div>
  );
}
