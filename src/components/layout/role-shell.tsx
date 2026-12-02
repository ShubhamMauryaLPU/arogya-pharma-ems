import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthProvider } from "@/context/auth-context";
import { AppShell } from "@/components/layout/app-shell";
import { getVerifiedSession } from "@/lib/auth/dal";

export async function RoleShell({ children }: { children: ReactNode }) {
  await connection();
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
