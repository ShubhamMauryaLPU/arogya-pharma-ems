import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { PublicHomePage } from "@/components/public/home-page";
import { PublicShell } from "@/components/public/public-shell";
import { AuthProvider } from "@/context/auth-context";
import { getVerifiedSession } from "@/lib/auth/dal";
import { getRoleHomePath } from "@/lib/auth/rbac";
import { SessionRefreshRequiredError, SessionUnavailableError } from "@/lib/auth/session-errors";
import { SessionUnavailable } from "@/components/auth/session-unavailable";

async function GuestOnly({ children }: { children: ReactNode }) {
  let session;
  let renew = false;
  try {
    session = await getVerifiedSession();
  } catch (error) {
    if (error instanceof SessionUnavailableError) return <SessionUnavailable />;
    if (error instanceof SessionRefreshRequiredError) renew = true;
    else throw error;
  }
  if (renew) redirect("/session/renew");
  if (session) redirect(getRoleHomePath(session.user.role));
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
