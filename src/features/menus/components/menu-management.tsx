"use client";

import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { StatsCard } from "@/components/charts/stats-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MenuIcon } from "@/features/menus/components/menu-icon";
import { menuService } from "@/features/menus/services/menu.service";
import type { MenuTreeNode } from "@/features/menus/types";

export function countMenuNodes(menus: readonly MenuTreeNode[]): number {
  return menus.reduce(
    (total, menu) => total + 1 + countMenuNodes(menu.children ?? []),
    0,
  );
}

export function countMenuPositions(menus: readonly MenuTreeNode[]): {
  sidebar: number;
  topbar: number;
} {
  return menus.reduce(
    (acc, menu) => {
      const childCounts = countMenuPositions(menu.children ?? []);
      return {
        sidebar: acc.sidebar + (menu.position === "sidebar" ? 1 : 0) + childCounts.sidebar,
        topbar: acc.topbar + (menu.position === "topbar" ? 1 : 0) + childCounts.topbar,
      };
    },
    { sidebar: 0, topbar: 0 },
  );
}

function MenuTreePreview({
  menus,
  emptyMessage,
}: {
  menus: readonly MenuTreeNode[];
  emptyMessage: string;
}) {
  if (!menus.length) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">{emptyMessage}</p>;
  }

  return (
    <ul className="space-y-2">
      {menus.map((menu) => (
        <li
          key={menu._id}
          className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
                <MenuIcon name={menu.icon} size={16} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{menu.label}</p>
                <p className="truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {menu.url ?? menu.action ?? "Group container"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Badge tone="neutral">{menu.position}</Badge>
              {menu.children?.length ? (
                <Badge tone="success">{menu.children.length} sub</Badge>
              ) : null}
            </div>
          </div>

          {menu.children?.length ? (
            <ul className="mt-2.5 space-y-1.5 border-l border-zinc-200 pl-3 dark:border-zinc-800">
              {menu.children.map((child) => (
                <li
                  key={child._id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                    <MenuIcon name={child.icon ?? menu.icon} size={14} />
                    <span className="truncate">{child.label}</span>
                  </span>
                  <span className="truncate font-mono text-zinc-500 dark:text-zinc-400">
                    {child.url ?? child.action ?? "—"}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function MenuManagement() {
  const [publicQuery, privateQuery] = useQueries({
    queries: [
      {
        queryKey: ["menus", "management", "public"],
        queryFn: async ({ signal }) => {
          const res = await menuService.getPublicMenus(undefined, signal);
          if (!res.success || !Array.isArray(res.data)) {
            throw new Error("Unable to load public menus");
          }
          return res.data;
        },
      },
      {
        queryKey: ["menus", "management", "private"],
        queryFn: async ({ signal }) => {
          const res = await menuService.getAdminPrivateMenus(undefined, signal);
          if (!res.success || !Array.isArray(res.data)) {
            throw new Error("Unable to load private menus");
          }
          return res.data;
        },
      },
    ],
  });

  const publicMenus = useMemo(() => publicQuery.data ?? [], [publicQuery.data]);
  const privateMenus = useMemo(() => privateQuery.data ?? [], [privateQuery.data]);

  const publicCount = useMemo(() => countMenuNodes(publicMenus), [publicMenus]);
  const privateCount = useMemo(() => countMenuNodes(privateMenus), [privateMenus]);
  const totalCount = publicCount + privateCount;

  const publicPositions = useMemo(() => countMenuPositions(publicMenus), [publicMenus]);
  const privatePositions = useMemo(() => countMenuPositions(privateMenus), [privateMenus]);

  const isLoading = publicQuery.isPending || privateQuery.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Menu Management</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Overview of all public and private navigation menus configured in the system.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            void publicQuery.refetch();
            void privateQuery.refetch();
          }}
          disabled={publicQuery.isFetching || privateQuery.isFetching}
        >
          {publicQuery.isFetching || privateQuery.isFetching ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard
          label="Total Menus"
          value={isLoading ? "—" : totalCount}
          hint={`${publicMenus.length + privateMenus.length} top-level groups`}
          icon="LayoutDashboard"
        />
        <StatsCard
          label="Public Menus"
          value={publicQuery.isPending ? "—" : publicCount}
          hint={`${publicPositions.sidebar} sidebar · ${publicPositions.topbar} topbar`}
          icon="Globe"
        />
        <StatsCard
          label="Private Menus"
          value={privateQuery.isPending ? "—" : privateCount}
          hint={`${privatePositions.sidebar} sidebar · ${privatePositions.topbar} topbar`}
          icon="ShieldCheck"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Public Menus"
          description="Menus visible on public pages and guest navigation."
          action={
            <Badge tone="neutral">
              {publicQuery.isPending ? "Loading..." : `${publicCount} total`}
            </Badge>
          }
        >
          {publicQuery.isPending ? (
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
                />
              ))}
            </div>
          ) : publicQuery.isError ? (
            <p className="text-sm text-red-600 dark:text-red-400">
              {publicQuery.error instanceof Error
                ? publicQuery.error.message
                : "Failed to load public menus."}
            </p>
          ) : (
            <MenuTreePreview
              menus={publicMenus}
              emptyMessage="No public menus configured."
            />
          )}
        </Card>

        <Card
          title="Private Menus"
          description="Role-assigned menus for authenticated employee workspaces."
          action={
            <Badge tone="success">
              {privateQuery.isPending ? "Loading..." : `${privateCount} total`}
            </Badge>
          }
        >
          {privateQuery.isPending ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
                />
              ))}
            </div>
          ) : privateQuery.isError ? (
            <p className="text-sm text-red-600 dark:text-red-400">
              {privateQuery.error instanceof Error
                ? privateQuery.error.message
                : "Failed to load private menus."}
            </p>
          ) : (
            <MenuTreePreview
              menus={privateMenus}
              emptyMessage="No private menus assigned."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
