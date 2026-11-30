import { Suspense, type ReactNode } from "react";
import { RoleGate } from "@/app/_components/auth/role-gate";

export default function SuperAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Checking Super Admin access...</p>}>
      <RoleGate area="superadmin">{children}</RoleGate>
    </Suspense>
  );
}
