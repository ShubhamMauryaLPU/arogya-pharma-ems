import { Suspense, type ReactNode } from "react";
import { RoleShell } from "@/components/layout/role-shell";

function WorkspaceShellSkeleton() {
  return (
    <div
      className="flex min-h-dvh w-full bg-zinc-50 dark:bg-zinc-900"
      aria-busy="true"
      aria-label="Loading workspace"
    >
      <aside className="hidden h-dvh w-64 shrink-0 border-r border-zinc-200 bg-white p-4 lg:flex lg:flex-col dark:border-zinc-800 dark:bg-zinc-950">
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="mt-6 space-y-2.5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
            />
          ))}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-16 border-b border-zinc-200 bg-white px-4 lg:h-20 dark:border-zinc-800 dark:bg-zinc-950" />
        <div className="space-y-6 p-3 sm:p-5 lg:p-6">
          <div className="h-16 w-72 max-w-full animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800" />
          <div className="h-36 animate-pulse rounded-lg bg-white dark:bg-zinc-950" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-lg bg-white dark:bg-zinc-950"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceShellSkeleton />}>
      <RoleShell>{children}</RoleShell>
    </Suspense>
  );
}
