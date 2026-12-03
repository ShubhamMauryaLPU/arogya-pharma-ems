"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils/format";
import {
  isGroupAction,
  isLogoutAction,
  useTopbarActions,
  type TopbarActionHandler,
} from "../hooks/use-topbar-actions";
import { usePrivateMenus } from "../queries/use-private-menus";
import type { MenuTreeNode } from "../types";
import { MenuIcon } from "./menu-icon";

const itemClass =
  "flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-zinc-800";
const selectedClass =
  "bg-emerald-50 text-emerald-800 hover:bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-950/60";
const dividerClass = "mt-1 border-t border-zinc-200 pt-1 dark:border-zinc-800";

function containsLogout(nodes: MenuTreeNode[]): boolean {
  return nodes.some((node) => isLogoutAction(node.action) || containsLogout(node.children));
}

function TopbarMenuItem({ node, resolveAction, busy, onRun, onNavigate }: {
  node: MenuTreeNode;
  resolveAction: (action?: string) => TopbarActionHandler | undefined;
  busy: boolean;
  onRun: (handler: TopbarActionHandler) => void;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (node.children.length) {
    return (
      <li>
        <button type="button" className={itemClass} aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
          <MenuIcon name={node.icon} />
          <span className="flex-1">{node.label}</span>
          <span className={cn("text-zinc-500 transition-transform", expanded && "rotate-180")}>
            <MenuIcon name="ChevronDown" size={16} />
          </span>
        </button>
        {expanded && (
          <ul className="mt-1 space-y-1 pl-3">
            {node.children.map((child) => (
              <TopbarMenuItem key={child._id} node={child} resolveAction={resolveAction} busy={busy} onRun={onRun} onNavigate={onNavigate} />
            ))}
          </ul>
        )}
      </li>
    );
  }

  if (isGroupAction(node.action)) return null;

  if (node.url) {
    return (
      <li>
        <Link href={node.url} className={itemClass} onClick={onNavigate}>
          <MenuIcon name={node.icon} />
          <span>{node.label}</span>
        </Link>
      </li>
    );
  }

  const handler = resolveAction(node.action);
  if (!handler) return null;
  const logout = isLogoutAction(node.action);

  return (
    <li className={logout ? dividerClass : undefined}>
      <button
        type="button"
        className={cn(itemClass, handler.selected && selectedClass)}
        aria-pressed={handler.selected}
        disabled={logout && busy}
        onClick={() => onRun(handler)}
      >
        <MenuIcon name={node.icon} />
        <span className="flex-1">{node.label}</span>
        {handler.selected && <MenuIcon name="Check" size={16} />}
      </button>
    </li>
  );
}

/** Account dropdown in the header, driven by menus with `position: "topbar"`. */
export function TopbarUserMenu() {
  const { user, logout, isSubmitting } = useAuth();
  const menus = usePrivateMenus("topbar");
  const resolveAction = useTopbarActions();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const items = menus.data ?? [];
  // Never leave the user without a way to sign out if the menu is missing or fails to load.
  const needsFallbackLogout = !containsLogout(items);

  async function run(handler: TopbarActionHandler) {
    setError(null);
    try {
      await handler.run();
    } catch {
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label="Account menu"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-zinc-200 bg-white py-1.5 pl-2 pr-3 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
      >
        <Avatar name={user.name} src={user.avatar} tone="accent" />
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-40 truncate text-sm font-semibold">{user.name}</span>
          <span className="block text-xs text-zinc-500 dark:text-zinc-400">{user.role?.label}</span>
        </span>
        <span className={cn("text-zinc-500 transition-transform", open && "rotate-180")}>
          <MenuIcon name="ChevronDown" size={16} />
        </span>
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="border-b border-zinc-200 px-3 pb-3 pt-2 dark:border-zinc-800">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{user.username ?? user.email}</p>
          </div>
          <div className="pt-2">
            {menus.isPending && <p role="status" className="px-3 py-2 text-sm text-zinc-500">Loading menu...</p>}
            {menus.isError && !menus.data && (
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <p role="alert" className="text-sm text-zinc-500">Menu couldn&rsquo;t be loaded.</p>
                <Button type="button" variant="secondary" size="sm" disabled={menus.isFetching} onClick={() => void menus.refetch()}>
                  Retry
                </Button>
              </div>
            )}
            <ul className="space-y-1">
              {items.map((node) => (
                <TopbarMenuItem
                  key={node._id}
                  node={node}
                  resolveAction={resolveAction}
                  busy={isSubmitting}
                  onRun={(handler) => void run(handler)}
                  onNavigate={() => setOpen(false)}
                />
              ))}
              {needsFallbackLogout && (
                <li className={dividerClass}>
                  <button type="button" className={itemClass} disabled={isSubmitting} onClick={() => void run({ run: logout })}>
                    <MenuIcon name="LogOut" />
                    <span>{isSubmitting ? "Signing out..." : "Sign out"}</span>
                  </button>
                </li>
              )}
            </ul>
            {error && <p role="alert" className="px-3 pt-2 text-xs text-red-600">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
