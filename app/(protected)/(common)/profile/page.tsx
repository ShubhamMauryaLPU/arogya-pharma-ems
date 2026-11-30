import { Suspense } from "react";
import { Badge } from "@/app/_components/ui/badge";
import { Card } from "@/app/_components/ui/card";
import { requireAuth } from "@/app/_lib/dal";

async function ProfileDetails() {
  const { user } = await requireAuth();

  return (
    <Card title={user.name} description={user.role.label}>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-zinc-500">Employee Username</dt>
          <dd className="mt-1 font-medium">{user.username ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Email</dt>
          <dd className="mt-1 font-medium">{user.email}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Phone</dt>
          <dd className="mt-1 font-medium">{user.phone ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Account Status</dt>
          <dd className="mt-1">
            <Badge tone={user.status === "active" ? "success" : "warning"}>
              {user.status}
            </Badge>
          </dd>
        </div>
      </dl>
    </Card>
  );
}

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-sm text-zinc-500">
          Common authenticated view shared across Super Admin, Admin, and Employees.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading profile...</p>}>
        <ProfileDetails />
      </Suspense>
    </div>
  );
}
