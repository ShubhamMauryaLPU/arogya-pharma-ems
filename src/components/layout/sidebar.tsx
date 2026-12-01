"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ADMIN_NAV_ITEMS,
  COMMON_NAV_ITEMS,
  EMPLOYEE_NAV_ITEMS,
  SUPERADMIN_NAV_ITEMS,
  type NavItem,
} from "@/config/navigation";
import { canAccessArea } from "@/lib/auth/rbac";
import { cn } from "@/lib/utils/format";
import type { EmployeeRole } from "@/features/auth/types";
import { Button } from "@/components/ui/button";

function renderNavSection(
  heading: string,
  items: readonly NavItem[],
  pathname: string,
  onNavigate?: () => void,
) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-1">
      <p className="px-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
        {heading}
      </p>
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

export function Sidebar({ role, onNavigate, onClose }: {
  role: EmployeeRole | null;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full min-h-0 w-full flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex shrink-0 items-start justify-between gap-2 border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
        <div>
          <p className="text-base font-bold tracking-tight">Arogya Pharma EMS</p>
          <p className="text-xs text-zinc-500">Employee Management System</p>
        </div>
        {onClose && (
          <Button type="button" variant="ghost" size="sm" className="min-h-11 min-w-11 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2" aria-label="Close navigation" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m6 6 12 12M6 18 18 6" />
            </svg>
          </Button>
        )}
      </div>
      <nav aria-label="Main navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4">
        {canAccessArea(role, "superadmin") &&
          renderNavSection("Super Admin", SUPERADMIN_NAV_ITEMS, pathname, onNavigate)}
        {canAccessArea(role, "admin") &&
          renderNavSection("Admin", ADMIN_NAV_ITEMS, pathname, onNavigate)}
        {canAccessArea(role, "employee") &&
          renderNavSection("Employee Portal", EMPLOYEE_NAV_ITEMS, pathname, onNavigate)}
        {renderNavSection("Common", COMMON_NAV_ITEMS, pathname, onNavigate)}
      </nav>
    </aside>
  );
}
