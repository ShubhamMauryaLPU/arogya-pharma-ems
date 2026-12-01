import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/dal";
import { getRoleHomePath } from "@/lib/auth/rbac";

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
