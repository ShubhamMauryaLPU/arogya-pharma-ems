import type { ReactNode } from "react";
import { AuthProvider } from "@/context/auth-context";
import { AppShell } from "@/components/layout/app-shell";
import { getVerifiedSession } from "@/lib/auth/dal";
import { redirect } from "next/navigation";

export async function RoleShell({ children }: { children: ReactNode }) {
  const session = await getVerifiedSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <AuthProvider key={`${session.user.id}:${session.role}`} initialUser={session.user}>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  );
}
