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
import styles from "./sidebar.module.css";

function renderNavSection(
  heading: string,
  items: readonly NavItem[],
  pathname: string,
  onNavigate?: () => void,
) {
  if (items.length === 0) return null;

  return (
    <div className={heading === "Common" ? styles.commonSection : undefined}>
      <p className={styles.sectionTitle}>
        {heading}
      </p>
      <div className={styles.fallbackLinks}>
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
              className={styles.fallbackLink}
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
    <aside className={styles.sidebar} data-workspace-sidebar="">
      <div className={styles.brandRow}>
        <Link href="/dashboard" className={styles.brand}>
          <Image src="/icons/arogya-icon-192.png" alt="" width={34} height={34} />
          <span><strong>Arogya Pharma</strong><small>Employee Portal</small></span>
        </Link>
        {onClose && (
          <Button type="button" variant="ghost" size="sm" className="min-h-11 min-w-11 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2" aria-label="Close navigation" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m6 6 12 12M6 18 18 6" />
            </svg>
          </Button>
        )}
      </div>
      <nav aria-label="Main navigation" className={styles.navigation}>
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
