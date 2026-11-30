import { Suspense, type ReactNode } from "react";
import { RoleShell } from "@/app/_components/layout/role-shell";

export default function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
          Verifying employee session...
        </div>
      }
    >
      <RoleShell>{children}</RoleShell>
    </Suspense>
  );
}
