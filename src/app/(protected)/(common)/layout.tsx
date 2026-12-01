import { Suspense, type ReactNode } from "react";
import { RoleGate } from "@/components/auth/role-gate";

export default function CommonLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Checking access...</p>}>
      <RoleGate area="common">{children}</RoleGate>
    </Suspense>
  );
}
