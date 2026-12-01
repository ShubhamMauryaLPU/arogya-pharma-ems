import type { ReactNode } from "react";
import { AuthProvider } from "@/context/auth-context";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { getVerifiedSession } from "@/lib/auth/dal";
import { redirect } from "next/navigation";

export async function RoleShell({ children }: { children: ReactNode }) {
  const session = await getVerifiedSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <AuthProvider key={`${session.user.id}:${session.role}`} initialUser={session.user}>
      <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-900">
        <Sidebar role={session.role} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </AuthProvider>
  );
}
