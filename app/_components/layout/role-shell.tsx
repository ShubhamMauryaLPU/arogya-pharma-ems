import type { ReactNode } from "react";
import { AuthProvider } from "@/app/_context/auth-context";
import { Header } from "@/app/_components/layout/header";
import { Sidebar } from "@/app/_components/layout/sidebar";
import { getVerifiedSession } from "@/app/_lib/dal";
import { redirect } from "next/navigation";

export async function RoleShell({ children }: { children: ReactNode }) {
  const session = await getVerifiedSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <AuthProvider initialUser={session.user}>
      <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-900">
        <Sidebar role={session.role} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header user={session.user} />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </AuthProvider>
  );
}
