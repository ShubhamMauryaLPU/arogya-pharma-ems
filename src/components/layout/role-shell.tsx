import type { ReactNode } from "react";
import { connection } from "next/server";
import { AuthProvider } from "@/context/auth-context";
import { AppShell } from "@/components/layout/app-shell";
import { requireAuth } from "@/lib/auth/dal";
import { SessionUnavailableError } from "@/lib/auth/session-errors";
import { SessionUnavailable } from "@/components/auth/session-unavailable";

export async function RoleShell({ children }: { children: ReactNode }) {
  await connection();
  let session;
  try {
    session = await requireAuth();
  } catch (error) {
    if (error instanceof SessionUnavailableError) return <SessionUnavailable />;
    throw error;
  }

  return (
    <AuthProvider key={`${session.user.id}:${session.role}:${session.user.role.menuBasePath ?? ""}`} initialUser={session.user}>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  );
}
