"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/form-field";
import { ImageField } from "@/components/admin/image-field";
import { DocumentField } from "@/components/admin/document-field";
import type { Profile } from "@/src/lib/content/schema";

type ProfileIdentitySectionProps = {
  profile: Profile;
  errorsByPath: Record<string, string>;
  onUpdateProfile: (patch: Partial<Profile>) => void;
  onReplaceProfile: (profile: Profile) => void;
};

export function ProfileIdentitySection({
  profile,
  errorsByPath,
  onUpdateProfile,
  onReplaceProfile,
}: ProfileIdentitySectionProps) {
  return (
    <>
      <fieldset className="border-line space-y-5 rounded-lg border p-5">
        <legend className="px-1 text-sm font-medium">
          Identity &amp; introduction
        </legend>

        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            id="profile-name"
            label="Full name"
            type="text"
            value={profile.name}
            autoComplete="name"
            error={errorsByPath["profile.name"]}
            onChange={(event) =>
              onUpdateProfile({ name: event.currentTarget.value })
            }
          />
          <TextField
            id="profile-role"
            label="Role / title"
            type="text"
            value={profile.role}
            error={errorsByPath["profile.role"]}
            onChange={(event) =>
              onUpdateProfile({ role: event.currentTarget.value })
            }
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            id="profile-location"
            label="Location"
            type="text"
            value={profile.location}
            error={errorsByPath["profile.location"]}
            onChange={(event) =>
              onUpdateProfile({ location: event.currentTarget.value })
            }
          />
          <TextField
            id="profile-availability"
            label="Availability"
            type="text"
            value={profile.availability}
            error={errorsByPath["profile.availability"]}
            onChange={(event) =>
              onUpdateProfile({ availability: event.currentTarget.value })
            }
          />
        </div>

        <TextField
          id="profile-timezone"
          label="Timezone"
          type="text"
          value={profile.timezone}
          error={errorsByPath["profile.timezone"]}
          placeholder="Africa/Addis_Ababa (EAT, UTC+3)"
          onChange={(event) =>
            onUpdateProfile({ timezone: event.currentTarget.value })
          }
        />

        <TextAreaField
          id="profile-bio"
          label="Bio (About / Approach section)"
          rows={4}
          value={profile.bio}
          error={errorsByPath["profile.bio"]}
          onChange={(event) =>
            onUpdateProfile({ bio: event.currentTarget.value })
          }
        />
      </fieldset>

      <ImageField
        id="profile-photo"
        label="Profile photo"

        src={profile.photo.src}
        alt={profile.photo.alt}
        srcError={errorsByPath["profile.photo.src"]}
        altError={errorsByPath["profile.photo.alt"]}
        onChangeSrc={(src) =>
          onUpdateProfile({ photo: { ...profile.photo, src } })
        }
        onChangeAlt={(alt) =>
          onUpdateProfile({ photo: { ...profile.photo, alt } })
        }
      />

      <fieldset className="border-line space-y-4 rounded-lg border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <legend className="text-sm font-medium">
              Resume / CV link (optional)
            </legend>
          </div>
          {profile.resume ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const rest = { ...profile };
                delete rest.resume;
                onReplaceProfile(rest);
              }}
              className="text-muted hover:text-ink"
            >
              <Trash2 aria-hidden="true" size={14} />
              Remove resume
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onUpdateProfile({
                  resume: { label: "Download CV", href: "/resume.pdf" },
                })
              }
            >
              <Plus aria-hidden="true" size={14} />
              Add resume link
            </Button>
          )}
        </div>

        {profile.resume ? (
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="profile-resume-label"
              label="Button label"
              type="text"
              value={profile.resume.label}
              error={errorsByPath["profile.resume.label"]}
              onChange={(event) =>
                onUpdateProfile({
                  resume: {
                    ...profile.resume!,
                    label: event.currentTarget.value,
                  },
                })
              }
            />
            <DocumentField
              id="profile-resume"
              label="Résumé PDF"
              path={profile.resume.href}
              onChange={(href) =>
                onUpdateProfile({ resume: { ...profile.resume!, href } })
              }
            />
          </div>
        ) : null}
      </fieldset>
    </>
  );
}
