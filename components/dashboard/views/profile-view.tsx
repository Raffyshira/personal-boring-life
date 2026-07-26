"use client";

import { ProfileInfoForm } from "@/components/dashboard/features/profile/profile-info-form";
import { ProfilePasswordForm } from "@/components/dashboard/features/profile/profile-password-form";
import { ProfileDangerZone } from "@/components/dashboard/features/profile/profile-danger-zone";

export function ProfileView({ initialData }: { initialData: any }) {
  return (
    <div className="space-y-6 pb-24">
      <ProfileInfoForm initialData={initialData} />
      <ProfilePasswordForm />
      <ProfileDangerZone />
    </div>
  );
}
