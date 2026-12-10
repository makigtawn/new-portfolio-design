"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { ReorderControls } from "@/components/ui/reorder-controls";
import { moveArrayItem } from "@/src/lib/admin/content-helpers";
import type { Profile } from "@/src/lib/content/schema";

type ProfileSocialsSectionProps = {
  profile: Profile;
  errorsByPath: Record<string, string>;
  onUpdateProfile: (patch: Partial<Profile>) => void;
};

export function ProfileSocialsSection({
  profile,
  errorsByPath,
  onUpdateProfile,
}: ProfileSocialsSectionProps) {
  return (
    <fieldset className="border-line space-y-5 rounded-lg border p-5">
      <legend className="px-1 text-sm font-medium">
        Contact &amp; social links
      </legend>

      <TextField
        id="profile-email"
        label="Contact email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        value={profile.email}
        error={errorsByPath["profile.email"]}
        onChange={(event) =>
          onUpdateProfile({ email: event.currentTarget.value })
        }
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">Social links</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onUpdateProfile({
                socials: [...profile.socials, { label: "", url: "https://" }],
              })
            }
          >
            <Plus aria-hidden="true" size={14} />
            Add link
          </Button>
        </div>

        {profile.socials.length === 0 ? (
          <p className="text-muted text-xs">No social links added yet.</p>
        ) : (
          <div className="space-y-3">
            {profile.socials.map((social, index) => (
              <div
                key={index}
                className="border-line bg-wash/35 grid gap-3 rounded-md border p-3.5 sm:grid-cols-[10rem_1fr_auto] sm:items-start"
              >
                <TextField
                  id={`social-label-${index}`}
                  label="Platform"
                  type="text"
                  value={social.label}
                  placeholder="GitHub"
                  error={errorsByPath[`profile.socials.${index}.label`]}
                  onChange={(event) => {
                    const label = event.currentTarget.value;
                    onUpdateProfile({
                      socials: profile.socials.map((item, idx) =>
                        idx === index ? { ...item, label } : item,
                      ),
                    });
                  }}
                />
                <TextField
                  id={`social-url-${index}`}
                  label="Profile URL"
                  type="url"
                  value={social.url}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="https://github.com/..."
                  error={errorsByPath[`profile.socials.${index}.url`]}
                  onChange={(event) => {
                    const url = event.currentTarget.value;
                    onUpdateProfile({
                      socials: profile.socials.map((item, idx) =>
                        idx === index ? { ...item, url } : item,
                      ),
                    });
                  }}
                />
                <div className="sm:mt-6">
                  <ReorderControls
                    index={index}
                    total={profile.socials.length}
                    itemLabel={social.label || "link"}
                    onMoveUp={() =>
                      onUpdateProfile({
                        socials: moveArrayItem(
                          profile.socials,
                          index,
                          index - 1,
                        ),
                      })
                    }
                    onMoveDown={() =>
                      onUpdateProfile({
                        socials: moveArrayItem(
                          profile.socials,
                          index,
                          index + 1,
                        ),
                      })
                    }
                    onRemove={() =>
                      onUpdateProfile({
                        socials: profile.socials.filter(
                          (_, idx) => idx !== index,
                        ),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </fieldset>
  );
}
