import { Suspense, type ReactNode } from "react";
import { RoleGate } from "@/app/_components/auth/role-gate";

export default function EmployeeLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Loading employee portal...</p>}>
      <RoleGate area="employee">{children}</RoleGate>
    </Suspense>
  );
}
