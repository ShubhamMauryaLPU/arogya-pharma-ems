"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";

export function Header() {
  const { user, logout, isSubmitting } = useAuth();
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    try {
      setError(null);
      await logout();
    } catch {
      setError("Sign out failed. Please try again.");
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
        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        <Button variant="secondary" size="sm" onClick={handleLogout} disabled={isSubmitting}>
          {isSubmitting ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </header>
  );
}
