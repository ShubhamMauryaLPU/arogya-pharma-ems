import { Suspense, type ReactNode } from "react";
import { RoleGate } from "@/app/_components/auth/role-gate";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Checking Admin access...</p>}>
      <RoleGate area="admin">{children}</RoleGate>
    </Suspense>
  );
}
