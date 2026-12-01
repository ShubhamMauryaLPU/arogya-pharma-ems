import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { PublicHomePage } from "@/components/public/home-page";
import { PublicShell } from "@/components/public/public-shell";
import { AuthProvider } from "@/context/auth-context";
import { getVerifiedSession } from "@/lib/auth/dal";
import { getRoleHomePath } from "@/lib/auth/rbac";

async function GuestOnly({ children }: { children: ReactNode }) {
  const session = await getVerifiedSession();
  if (session) redirect(getRoleHomePath(session.role));
  return <AuthProvider>{children}</AuthProvider>;
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShell
      authContent={
        <Suspense fallback={<p role="status" className="text-sm text-zinc-500 dark:text-zinc-400">Checking session...</p>}>
          <GuestOnly>{children}</GuestOnly>
        </Suspense>
      }
    >
      <PublicHomePage />
    </PublicShell>
  );
}
