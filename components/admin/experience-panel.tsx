"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EducationSection } from "@/components/admin/experience/education-section";
import { WorkExperienceSection } from "@/components/admin/experience/work-experience-section";
import { CredentialsSection } from "@/components/admin/experience/credentials-section";
import type {
  AchievementItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from "@/src/lib/admin/content-helpers";

type ExperiencePanelProps = {
  experience: ExperienceItem[];
  education: EducationItem[];
  errorsByPath: Record<string, string>;
  onChangeExperience: (experience: ExperienceItem[]) => void;
  onChangeEducation: (education: EducationItem[]) => void;
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  onChangeCertifications: (items: CertificationItem[]) => void;
  onChangeAchievements: (items: AchievementItem[]) => void;
};

export function ExperiencePanel({
  experience,
  education,
  errorsByPath,
  onChangeExperience,
  onChangeEducation,
  certifications,
  achievements,
  onChangeCertifications,
  onChangeAchievements,
}: ExperiencePanelProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<
    | { kind: "experience"; index: number; label: string }
    | { kind: "education"; index: number; label: string }
    | null
  >(null);

  function handleConfirmDelete() {
    if (!deleteConfirm) return;
    if (deleteConfirm.kind === "experience") {
      onChangeExperience(
        experience.filter((_, idx) => idx !== deleteConfirm.index),
      );
    } else {
      onChangeEducation(
        education.filter((_, idx) => idx !== deleteConfirm.index),
      );
    }
    setDeleteConfirm(null);
  }

  return (
    <div className="space-y-10">
      <WorkExperienceSection
        experience={experience}
        errorsByPath={errorsByPath}
        onChange={onChangeExperience}
        onRequestDelete={(index, label) =>
          setDeleteConfirm({ kind: "experience", index, label })
        }
      />

      <EducationSection
        education={education}
        errorsByPath={errorsByPath}
        onChange={onChangeEducation}
        onRequestDelete={(index, label) =>
          setDeleteConfirm({ kind: "education", index, label })
        }
      />

      <CredentialsSection
        certifications={certifications}
        achievements={achievements}
        onChangeCertifications={onChangeCertifications}
        onChangeAchievements={onChangeAchievements}
      />

      <ConfirmDialog
        open={deleteConfirm !== null}
        title={`Remove "${deleteConfirm?.label ?? "this entry"}"?`}

        confirmLabel="Remove"
        cancelLabel="Keep"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm(null)}
      />
    </div>
  );
}
