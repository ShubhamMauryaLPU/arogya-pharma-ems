"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Input } from "@/components/ui/input";
import { MenuIcon } from "@/features/menus/components/menu-icon";
import { menuKeys } from "@/features/menus/queries/private-menu-options";
import { menuService } from "@/features/menus/services/menu.service";
import {
  filterMenuTreeBySearch,
  filterMenuTreeByUserType,
  type MenuUserTypeFilter,
} from "@/features/menus/utils/menu-tree";
import type { MenuTreeNode } from "@/features/menus/types";

type ScopeFilter = "all" | "private" | "public";

function MenuStatusNode({
  menu,
  pendingId,
  onToggle,
}: {
  menu: MenuTreeNode;
  pendingId: string | null;
  onToggle: (menu: MenuTreeNode) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const children = menu.children ?? [];
  const hasChildren = children.length > 0;
  const active = menu.isActive !== false;
  const busy = pendingId === menu._id;
  const isParent = menu.level === 0;

  return (
    <li
      className={
        isParent
          ? "overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
          : ""
      }
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 ${
          isParent
            ? "bg-zinc-50/80 dark:bg-zinc-900/50"
            : "rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {hasChildren ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={expanded ? `Collapse ${menu.label}` : `Expand ${menu.label}`}
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex size-6 shrink-0 items-center justify-center rounded text-zinc-500 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`transition-transform ${expanded ? "rotate-90" : ""}`}
                aria-hidden="true"
              >
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          ) : (
            <span className="inline-block w-6 shrink-0 text-center text-xs text-zinc-400">
              {isParent ? "" : "└"}
            </span>
          )}

          <span
            className={`inline-flex size-8 shrink-0 items-center justify-center rounded-md ${
              isParent
                ? "bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300"
                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300"
            }`}
          >
            <MenuIcon name={menu.icon} size={16} />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className={`truncate text-sm ${isParent ? "font-semibold" : "font-medium"}`}>
                {menu.label}
              </p>
              {isParent ? (
                <Badge tone="neutral">
                  {hasChildren ? `Parent · ${children.length}` : "Parent"}
                </Badge>
              ) : (
                <Badge tone="neutral">Child (L{menu.level})</Badge>
              )}
            </div>
            <p className="truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {menu.url ?? menu.action ?? "Group container"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {menu.userType && <Badge tone="neutral">{menu.userType}</Badge>}
          <Badge tone="neutral">{menu.visibility}</Badge>
          <Badge tone="neutral">{menu.position}</Badge>
          <Badge tone={active ? "success" : "warning"}>
            {active ? "Active" : "Inactive"}
          </Badge>
          <Button
            type="button"
            size="sm"
            variant={active ? "secondary" : "primary"}
            disabled={busy}
            onClick={() => onToggle(menu)}
          >
            {busy ? "Updating..." : active ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </div>

      {hasChildren && expanded && (
        <ul className="ml-6 space-y-1 border-l-2 border-teal-500/25 py-2 pl-3 pr-2 dark:border-teal-400/25">
          {children.map((child) => (
            <MenuStatusNode
              key={child._id}
              menu={child}
              pendingId={pendingId}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function MenuStatusSection({
  publicMenus,
  privateMenus,
  isPending,
}: {
  publicMenus: readonly MenuTreeNode[];
  privateMenus: readonly MenuTreeNode[];
  isPending: boolean;
}) {
  const client = useQueryClient();
  const [scope, setScope] = useState<ScopeFilter>("all");
  const [userType, setUserType] = useState<MenuUserTypeFilter>("all");
  const [search, setSearch] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "status" | "alert"; message: string } | null>(null);

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      menuService.updateMenuStatus(id, isActive),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: menuKeys.all });
    },
  });

  const visibleTree = useMemo(() => {
    const source =
      scope === "public"
        ? publicMenus
        : scope === "private"
          ? privateMenus
          : [...privateMenus, ...publicMenus];

    const byUserType = filterMenuTreeByUserType(source, userType);
    return filterMenuTreeBySearch(byUserType, search);
  }, [scope, userType, publicMenus, privateMenus, search]);

  async function handleToggle(menu: MenuTreeNode) {
    const nextActive = menu.isActive === false;
    setPendingId(menu._id);
    setFeedback(null);
    try {
      await toggleMutation.mutateAsync({ id: menu._id, isActive: nextActive });
      setFeedback({
        tone: "status",
        message: `"${menu.label}" is now ${nextActive ? "active" : "inactive"}.`,
      });
    } catch (err) {
      setFeedback({
        tone: "alert",
        message: err instanceof Error ? err.message : "Unable to update menu status.",
      });
    } finally {
      setPendingId(null);
    }
  }

  return (
    <Card
      title="Active / Deactivate Menus"
      description="Expand any parent menu to view and toggle its child menus."
      action={
        <FilterTabs
          label="Menu visibility filter"
          value={scope}
          onChange={setScope}
          tabs={[
            { id: "all", label: "All" },
            { id: "private", label: "Private" },
            { id: "public", label: "Public" },
          ]}
        />
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <Input
              id="menu-status-search"
              aria-label="Search menus"
              placeholder="Search by parent or child menu label or route..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            id="menu-status-user-type"
            aria-label="Filter by user type"
            value={userType}
            onChange={(event) => setUserType(event.target.value as MenuUserTypeFilter)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 sm:w-52 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
          >
            <option value="all">All user types</option>
            <option value="employee">Employee</option>
            <option value="customer">Customer</option>
            <option value="none">Public (no user type)</option>
          </select>
        </div>

        {feedback && (
          <p
            role={feedback.tone}
            className={
              feedback.tone === "alert"
                ? "text-sm font-medium text-red-600 dark:text-red-400"
                : "text-sm font-medium text-emerald-700 dark:text-emerald-400"
            }
          >
            {feedback.message}
          </p>
        )}

        {isPending ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : !visibleTree.length ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No menus match the current filter.
          </p>
        ) : (
          <ul className="space-y-3">
            {visibleTree.map((menu) => (
              <MenuStatusNode
                key={menu._id}
                menu={menu}
                pendingId={pendingId}
                onToggle={(item) => void handleToggle(item)}
              />
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
