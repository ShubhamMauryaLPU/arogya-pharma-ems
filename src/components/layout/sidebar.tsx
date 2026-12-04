"use client";

import Link from "next/link";
import Image from "next/image";
import { getWorkspacePath } from "@/lib/auth/rbac";
import { useAuth } from "@/context/auth-context";
import type { EmployeeRole } from "@/features/auth/types";
import { Button } from "@/components/ui/button";
import { PrivateMenuNavigation } from "@/features/menus/components/private-menu-navigation";

export function Sidebar({ role, onNavigate, onClose }: {
  role: EmployeeRole | null;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const { user } = useAuth();

  return (
    <aside
      className="flex h-full w-full min-h-0 min-w-0 flex-col border-r border-[#dfe8e1] bg-white text-[#183c33] shadow-[2px_0_14px_#183c3305] dark:border-[#31463a] dark:bg-[#101d18] dark:text-[#e6f2e9]"
      data-workspace-sidebar=""
    >
      <div className="flex min-h-20 shrink-0 items-center justify-between gap-2 border-b border-[#dfe8e1] px-4 py-[18px] dark:border-[#31463a]">
        <Link href={getWorkspacePath(user?.role, "/dashboard")} className="flex min-w-0 items-center gap-2.5 no-underline">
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
      <nav aria-label="Main navigation" className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-3 pt-3 pb-[18px]">
        {role && <PrivateMenuNavigation variant="flyout" onNavigate={onNavigate} />}
      </nav>
    </aside>
  );
}
