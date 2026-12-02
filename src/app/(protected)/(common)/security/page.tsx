import { Suspense } from "react";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireAuth } from "@/lib/auth/dal";

async function SecuritySummary() {
  await connection();
  const { user } = await requireAuth();

  return (
    <Card
      title="Verification & Session Status"
      description="Reflects account verification flags from /api/v1/auth/me."
    >
      <div className="flex flex-wrap gap-3 text-sm">
        <Badge tone={user.isEmailVerified ? "success" : "warning"}>
          Email: {user.isEmailVerified ? "Verified" : "Unverified"}
        </Badge>
        <Badge tone={user.isPhoneVerified ? "success" : "warning"}>
          Phone: {user.isPhoneVerified ? "Verified" : "Unverified"}
        </Badge>
        <Badge tone={user.requiresProfileCompletion ? "warning" : "success"}>
          Profile: {user.requiresProfileCompletion ? "Incomplete" : "Complete"}
        </Badge>
      </div>
    </Card>
  );
}

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Account Security</h1>
        <p className="text-sm text-zinc-500">
          Common security overview for all authenticated EMS staff.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading security details...</p>}>
        <SecuritySummary />
      </Suspense>
    </div>
  );
}
