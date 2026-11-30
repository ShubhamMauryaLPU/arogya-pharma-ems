import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Arogya Pharma EMS
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
