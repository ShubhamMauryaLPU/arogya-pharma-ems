"use client";

import { Button } from "@/components/ui/button";
import { MenuIcon } from "@/features/menus/components/menu-icon";
import { TopbarUserMenu } from "@/features/menus/components/topbar-user-menu";

export function Header({ mobileSidebarOpen, onOpenMobileSidebar }: {
  mobileSidebarOpen: boolean;
  onOpenMobileSidebar: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 py-2 sm:px-6 lg:min-h-20 lg:pl-14 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Button type="button" variant="ghost" size="sm" className="min-h-11 min-w-11 shrink-0 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2" aria-label="Open navigation" aria-expanded={mobileSidebarOpen} aria-controls="mobile-sidebar" aria-haspopup="dialog" onClick={onOpenMobileSidebar}>
          <MenuIcon name="Menu" />
        </Button>
        <span className="truncate text-sm font-semibold">Employee Portal</span>
      </div>
      <TopbarUserMenu />
    </header>
  );
}
