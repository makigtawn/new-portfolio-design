"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ExperiencePanel } from "@/components/admin/experience-panel";
import { useAdminEditor } from "@/components/admin/hooks/use-admin-editor";
import { ProfilePanel } from "@/components/admin/profile-panel";
import { ProjectsPanel } from "@/components/admin/projects-panel";
import { PagesPanel } from "@/components/admin/pages-panel";
import { ServicesPanel } from "@/components/admin/services-panel";
import { SettingsPanel } from "@/components/admin/settings-panel";
import { StructurePanel } from "@/components/admin/structure-panel";
import { ThemePanel } from "@/components/admin/theme-panel";
import type { SiteContent } from "@/src/lib/content/schema";

export function AdminEditor({
  initialContent,
  initialPublishedContent,
}: {
  initialContent: SiteContent;
  initialPublishedContent?: SiteContent;
}) {
  const {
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
    hasUnpublishedChanges,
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
  } = useAdminEditor(initialContent, initialPublishedContent);

  return (
    <>
      <AdminShell
        ownerName={draft.profile.name || baseContent.profile.name}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        counts={{
          projects: draft.projects.length,
          pages: draft.pages.length,
          experience: draft.experience.length + (draft.education?.length ?? 0),
          services: draft.services.length,
        }}
        errorCounts={errorCounts}
        dirty={dirty}
        hasUnpublishedChanges={hasUnpublishedChanges}
        saving={saving}
        databaseBacked={databaseBacked}
        status={status}
        validationIssues={validationIssues}
        onSave={() => void saveContent()}
        onPublish={() => void publishContent()}
        onPreview={() => void previewContent()}
        onRequestDiscard={() => setDiscardDialogOpen(true)}
        onLogout={() => void logout()}
      >
        {activeSection === "projects" ? (
          <ProjectsPanel
            projects={draft.projects}
            savedSlugs={savedSlugs}
            errorsByPath={errorsByPath}
            onChange={(projects) =>
              updateDraft((current) => ({ ...current, projects }))
            }
          />
        ) : null}

        {activeSection === "pages" ? (
          <PagesPanel
            pages={draft.pages}
            onChange={(pages) =>
              updateDraft((current) => ({ ...current, pages }))
            }
          />
        ) : null}

        {activeSection === "experience" ? (
          <ExperiencePanel
            experience={draft.experience}
            education={draft.education ?? []}
            certifications={draft.certifications}
            achievements={draft.achievements}
            errorsByPath={errorsByPath}
            onChangeExperience={(experience) =>
              updateDraft((current) => ({ ...current, experience }))
            }
            onChangeEducation={(education) =>
              updateDraft((current) => ({ ...current, education }))
            }
            onChangeCertifications={(certifications) =>
              updateDraft((current) => ({ ...current, certifications }))
            }
            onChangeAchievements={(achievements) =>
              updateDraft((current) => ({ ...current, achievements }))
            }
          />
        ) : null}

        {activeSection === "services" ? (
          <ServicesPanel
            services={draft.services}
            errorsByPath={errorsByPath}
            onChange={(services) =>
              updateDraft((current) => ({ ...current, services }))
            }
          />
        ) : null}

        {activeSection === "profile" ? (
          <ProfilePanel
            profile={draft.profile}
            hero={draft.hero}
            errorsByPath={errorsByPath}
            onChangeProfile={(profile) =>
              updateDraft((current) => ({ ...current, profile }))
            }
            onChangeHero={(hero) =>
              updateDraft((current) => ({ ...current, hero }))
            }
          />
        ) : null}

        {activeSection === "settings" ? (
          <>
            <SettingsPanel
              content={draft}
              errorsByPath={errorsByPath}
              onChangeSeo={(seo) =>
                updateDraft((current) => ({ ...current, seo }))
              }
              onClearComment={clearCommentNotice}
              onApplyRawJson={(next) => updateDraft(() => next)}
              onChangeContent={(next) => updateDraft(() => next)}
            />
            <div className="mt-8">
              <StructurePanel
                content={draft}
                onChange={(next) => updateDraft(() => next)}
              />
            </div>
          </>
        ) : null}

        {activeSection === "theme" ? (
          <ThemePanel
            onChangeContent={(next) => updateDraft(() => next)}
            theme={draft.theme}
            content={draft}
            onChange={(theme) =>
              updateDraft((current) => ({ ...current, theme }))
            }
          />
        ) : null}
      </AdminShell>

      <ConfirmDialog
        open={discardDialogOpen}
        title="Discard unsaved edits?"

        confirmLabel="Discard edits"
        cancelLabel="Keep editing"
        destructive
        onConfirm={handleDiscardConfirm}
        onCancel={() => setDiscardDialogOpen(false)}
      />
    </>
  );
}
