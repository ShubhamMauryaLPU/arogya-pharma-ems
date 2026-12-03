"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  COMMON_NAV_ITEMS,
  EMPLOYEE_NAV_ITEMS,
  type NavItem,
} from "@/config/navigation";
import { canAccessArea } from "@/lib/auth/rbac";
import type { EmployeeRole } from "@/features/auth/types";
import { Button } from "@/components/ui/button";
import { PrivateMenuNavigation } from "@/features/menus/components/private-menu-navigation";
import { MenuIcon } from "@/features/menus/components/menu-icon";

const fallbackLinkClass =
  "flex min-h-11 items-center gap-3 rounded-lg px-3.5 py-[11px] text-[13px] font-medium leading-[1.45] text-[#183c33] no-underline transition-[background-color,color] duration-150 motion-reduce:transition-none hover:bg-[#e8f3ed] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#126c53] dark:text-[#e6f2e9] dark:hover:bg-[#223e31] dark:focus-visible:outline-[#8ad3af] data-[active]:bg-[#126c53] data-[active]:text-white data-[active]:shadow-[0_5px_14px_#126c5320] data-[active]:hover:bg-[#126c53] dark:data-[active]:bg-[#8ad3af] dark:data-[active]:text-[#101d18] dark:data-[active]:hover:bg-[#8ad3af] [&>svg]:size-[21px] [&>svg]:shrink-0 [&>svg]:text-[#126c53] dark:[&>svg]:text-[#8ad3af] data-[active]:[&>svg]:text-white dark:data-[active]:[&>svg]:text-[#101d18]";

function renderNavSection(
  heading: string,
  items: readonly NavItem[],
  pathname: string,
  onNavigate?: () => void,
) {
  if (items.length === 0) return null;

  return (
    <div className={heading === "Common" ? "mt-auto border-t border-[#dfe8e1] pt-3.5 dark:border-[#31463a]" : undefined}>
      <p className="mb-2 px-3.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5f716b] dark:text-[#b2c5b8]">
        {heading}
      </p>
      <div className="grid gap-[5px]">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const icon = item.href === "/security" ? "ShieldCheck"
            : item.href === "/profile" ? "UserRound"
            : item.href.includes("attendance") ? "CalendarDays"
            : item.href.includes("team") ? "Users" : "LayoutDashboard";
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={fallbackLinkClass}
              data-active={active || undefined}
            >
              <MenuIcon name={icon} />
              {item.label}
            </Link>
          );
        })}
      </div>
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
    <aside
      className="flex h-full w-full min-h-0 min-w-0 flex-col border-r border-[#dfe8e1] bg-white text-[#183c33] shadow-[2px_0_14px_#183c3305] dark:border-[#31463a] dark:bg-[#101d18] dark:text-[#e6f2e9]"
      data-workspace-sidebar=""
    >
      <div className="flex min-h-20 shrink-0 items-center justify-between gap-2 border-b border-[#dfe8e1] px-4 py-[18px] dark:border-[#31463a]">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5 no-underline">
          <Image src="/icons/arogya-icon-192.png" alt="" width={34} height={34} className="shrink-0 rounded-lg" />
          <span>
            <strong className="block text-sm leading-[1.3] font-semibold text-[#183c33] dark:text-[#e6f2e9]">
              Arogya Pharma
            </strong>
            <small className="mt-1 block text-[11px] leading-[1.4] text-[#5f716b] dark:text-[#b2c5b8]">
              Employee Portal
            </small>
          </span>
        </Link>
        {onClose && (
          <Button type="button" variant="ghost" size="sm" className="min-h-11 min-w-11 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#126c53] dark:focus-visible:outline-[#8ad3af]" aria-label="Close navigation" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m6 6 12 12M6 18 18 6" />
            </svg>
          </Button>
        )}
      </div>
      <nav
        aria-label="Main navigation"
        className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-3 pt-3 pb-[18px] [scrollbar-width:thin] [scrollbar-color:#5f716b_transparent] dark:[scrollbar-color:#b2c5b8_transparent] [&>*]:shrink-0"
      >
        {canAccessArea(role, "admin") ? (
          <PrivateMenuNavigation variant="flyout" onNavigate={onNavigate} />
        ) : canAccessArea(role, "employee") ? (
          renderNavSection("Employee Portal", EMPLOYEE_NAV_ITEMS, pathname, onNavigate)
        ) : null}
        {renderNavSection("Common", COMMON_NAV_ITEMS, pathname, onNavigate)}
      </nav>
    </aside>
  );
}
