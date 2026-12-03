"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePrivateMenus } from "../queries/use-private-menus";
import { menuContainsPath } from "../private-navigation";
import type { MenuTreeNode } from "../types";
import { MenuIcon } from "./menu-icon";
import { SidebarMenuTree } from "./sidebar-menu-tree";

function MenuNode({ menu, pathname, onNavigate }: {
  menu: MenuTreeNode;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = menuContainsPath(menu, pathname);
  const link = menu.url ? (
    <Link
      href={menu.url}
      onClick={onNavigate}
      aria-current={pathname === menu.url ? "page" : undefined}
      className={`flex min-h-10 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active ? "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200"
          : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
      }`}
    >
      {menu.icon && <MenuIcon name={menu.icon} />}
      <span>{menu.label}</span>
    </Link>
  ) : null;

  return (
    <li>
      {menu.children.length ? (
        <details open={active || undefined} className="group/menu">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-zinc-300 dark:hover:bg-zinc-800 [&::-webkit-details-marker]:hidden">
            <MenuIcon name={menu.icon} />
            <span className="flex-1">{menu.label}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="shrink-0 transition-transform group-open/menu:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
          </summary>
          <ul className="ml-5 mt-1 space-y-1 border-l border-zinc-200 pl-2 dark:border-zinc-800">
            {link && <li>{link}</li>}
            {menu.children.map(child => <MenuNode key={child._id} menu={child} pathname={pathname} onNavigate={onNavigate} />)}
          </ul>
        </details>
      ) : link}
    </li>
  );
}

export function PrivateMenuNavigation({ onNavigate, variant = "inline" }: { onNavigate?: () => void; variant?: "inline" | "flyout" }) {
  const pathname = usePathname();
  const query = usePrivateMenus();

  if (query.isPending) {
    return (
      <div role="status" aria-label="Loading navigation" className="space-y-2 px-1">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
          />
        ))}
      </div>
    );
  }
  if (!query.data && query.isError) {
    return (
      <div className="space-y-3 px-3">
        <p role="alert" className="text-sm text-zinc-500">Navigation couldn’t be loaded.</p>
        <Button variant="secondary" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>Try again</Button>
      </div>
    );
  }
  if (!query.data?.length) return <p className="px-3 text-sm text-zinc-500">No navigation items have been assigned.</p>;

  if (variant === "flyout") return <SidebarMenuTree key={pathname} menus={query.data} pathname={pathname} onNavigate={onNavigate} />;

  return (
    <ul className="space-y-1">
      {query.data.map(menu => <MenuNode key={menu._id} menu={menu} pathname={pathname} onNavigate={onNavigate} />)}
    </ul>
  );
}
