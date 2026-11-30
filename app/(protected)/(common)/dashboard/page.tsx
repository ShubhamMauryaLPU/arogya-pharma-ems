import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuth } from "@/app/_lib/dal";
import { getRoleHomePath } from "@/app/_lib/rbac";

async function RoleRedirect() {
  const session = await requireAuth();
  return redirect(getRoleHomePath(session.role));
}

export default function CommonDashboardRedirectPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Redirecting to your portal...</p>}>
      <RoleRedirect />
    </Suspense>
  );
}
