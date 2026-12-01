"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/auth-context";

export function Header({ desktopSidebarOpen, mobileSidebarOpen, onToggleDesktopSidebar, onOpenMobileSidebar }: {
  desktopSidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
}) {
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
    <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 py-2 sm:px-6 lg:pl-14 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Button type="button" variant="ghost" size="sm" className="min-h-11 min-w-11 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2" aria-label="Open navigation" aria-expanded={mobileSidebarOpen} aria-controls="mobile-sidebar" aria-haspopup="dialog" onClick={onOpenMobileSidebar}>
          <MenuIcon />
        </Button>
        <button
          type="button"
          className={`absolute top-8 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 lg:inline-flex dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 ${desktopSidebarOpen ? "left-0 -translate-x-1/2" : "left-3"}`}
          aria-label={desktopSidebarOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={desktopSidebarOpen}
          aria-controls="desktop-sidebar"
          onClick={onToggleDesktopSidebar}
        >
          <MenuIcon />
        </button>
        <span className="text-sm font-semibold">Employee Portal</span>
        {user?.role?.label && <span className="hidden sm:inline-flex"><Badge>{user.role.label}</Badge></span>}
      </div>
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        {user && (
          <div className="hidden min-w-0 max-w-48 text-right text-xs md:block">
            <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
              {user.name}
            </p>
            <p className="truncate text-zinc-500">{user.username ?? user.email}</p>
          </div>
        )}
        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        <ThemeToggle className="min-h-11 shrink-0" />
        <Button variant="secondary" size="sm" className="min-h-11 shrink-0" onClick={handleLogout} disabled={isSubmitting}>
          {isSubmitting ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </header>
  );
}

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}
