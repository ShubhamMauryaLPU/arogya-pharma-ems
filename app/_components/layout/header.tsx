"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/app/_components/ui/badge";
import { Button } from "@/app/_components/ui/button";
import { authService } from "@/app/_services/auth.service";
import type { AuthUser } from "@/app/_types";

export function Header({ user }: { user: AuthUser | null }) {
  const router = useRouter();

  async function handleLogout() {
    try {
      await authService.logout();
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold">Employee Portal</span>
        {user?.role?.label && <Badge>{user.role.label}</Badge>}
      </div>
      <div className="flex items-center gap-4">
        {user && (
          <div className="text-right text-xs">
            <p className="font-medium text-zinc-900 dark:text-zinc-100">
              {user.name}
            </p>
            <p className="text-zinc-500">{user.username ?? user.email}</p>
          </div>
        )}
        <Button variant="secondary" size="sm" onClick={handleLogout}>
          Sign out
        </Button>
      </div>
    </header>
  );
}
