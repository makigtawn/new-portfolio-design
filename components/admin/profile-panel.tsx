"use client";

import { ProfileHeroSection } from "@/components/admin/profile/profile-hero-section";
import { ProfileIdentitySection } from "@/components/admin/profile/profile-identity-section";
import { ProfileSocialsSection } from "@/components/admin/profile/profile-socials-section";
import type { Profile, SiteContent } from "@/src/lib/content/schema";

type ProfilePanelProps = {
  profile: Profile;
  hero: SiteContent["hero"];
  errorsByPath: Record<string, string>;
  onChangeProfile: (profile: Profile) => void;
  onChangeHero: (hero: SiteContent["hero"]) => void;
};

export function ProfilePanel({
  profile,
  hero,
  errorsByPath,
  onChangeProfile,
  onChangeHero,
}: ProfilePanelProps) {
  function updateProfile(patch: Partial<Profile>) {
    onChangeProfile({ ...profile, ...patch });
  }

  function updateHero(patch: Partial<SiteContent["hero"]>) {
    onChangeHero({ ...hero, ...patch });
  }

  return (
    <div className="space-y-8">
      <ProfileIdentitySection
        profile={profile}
        errorsByPath={errorsByPath}
        onUpdateProfile={updateProfile}
        onReplaceProfile={onChangeProfile}
      />
      <ProfileSocialsSection
        profile={profile}
        errorsByPath={errorsByPath}
        onUpdateProfile={updateProfile}
      />
      <ProfileHeroSection
        hero={hero}
        errorsByPath={errorsByPath}
        onUpdateHero={updateHero}
      />
    </div>
  );
}
