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

function renderNavSection(
  heading: string,
  items: readonly NavItem[],
  pathname: string,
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

export function Sidebar({ role }: { role: EmployeeRole | null }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
        <p className="text-base font-bold tracking-tight">Arogya Pharma EMS</p>
        <p className="text-xs text-zinc-500">Employee Management System</p>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {canAccessArea(role, "superadmin") &&
          renderNavSection("Super Admin", SUPERADMIN_NAV_ITEMS, pathname)}
        {canAccessArea(role, "admin") &&
          renderNavSection("Admin", ADMIN_NAV_ITEMS, pathname)}
        {canAccessArea(role, "employee") &&
          renderNavSection("Employee Portal", EMPLOYEE_NAV_ITEMS, pathname)}
        {renderNavSection("Common", COMMON_NAV_ITEMS, pathname)}
      </nav>
    </aside>
  );
}
