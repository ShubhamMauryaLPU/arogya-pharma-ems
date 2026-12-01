import { Suspense, type ReactNode } from "react";
import { AuthProvider } from "@/context/auth-context";
import { getVerifiedSession } from "@/lib/auth/dal";
import { getRoleHomePath } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

async function GuestOnly({ children }: { children: ReactNode }) {
  const session = await getVerifiedSession();
  if (session) redirect(getRoleHomePath(session.role));
  return <AuthProvider>{children}</AuthProvider>;
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Arogya Pharma EMS
          </p>
        </div>
        <Suspense fallback={<p className="text-sm text-zinc-500">Checking session...</p>}>
          <GuestOnly>{children}</GuestOnly>
        </Suspense>
      </div>
    </div>
  );
}
