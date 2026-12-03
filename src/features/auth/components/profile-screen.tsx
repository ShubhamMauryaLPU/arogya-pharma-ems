import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileContent } from "@/features/auth/components/profile-content";
import { requireAuth } from "@/lib/auth/dal";

async function ProfileDetails() {
  await connection();
  const { user } = await requireAuth();

  return <ProfileContent user={user} />;
}

export default function ProfileScreen() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        description="Complete employee profile and session details returned by the API."
      />
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading profile...</p>}>
        <ProfileDetails />
      </Suspense>
    </div>
  );
}
