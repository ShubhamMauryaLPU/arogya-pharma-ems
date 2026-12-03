"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { StatsCard } from "@/components/charts/stats-card";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { MenuAssignSection } from "@/features/menus/components/menu-assign-section";
import { MenuCopySection } from "@/features/menus/components/menu-copy-section";
import { MenuStatusSection } from "@/features/menus/components/menu-status-section";
import { menuService } from "@/features/menus/services/menu.service";
import type { MenuTreeNode } from "@/features/menus/types";
import { buildMenuTree } from "@/features/menus/utils/menu-tree";
import { roleService } from "@/features/roles/services/role.service";

type MenuSectionTab = "status" | "assign" | "copy";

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
        sidebar:
          acc.sidebar +
          (menu.position === "sidebar" ? 1 : 0) +
          childCounts.sidebar,
        topbar:
          acc.topbar +
          (menu.position === "topbar" ? 1 : 0) +
          childCounts.topbar,
      };
    },
    { sidebar: 0, topbar: 0 },
  );
}

export function MenuManagement() {
  const [activeTab, setActiveTab] = useState<MenuSectionTab>("status");

  const menusQuery = useQuery({
    queryKey: ["menus", "management", "all"],
    queryFn: async ({ signal }) => {
      const res = await menuService.getAllMenus(signal);
      if (
        !res.success ||
        !res.data ||
        !Array.isArray(res.data.employee) ||
        !Array.isArray(res.data.customer)
      ) {
        throw new Error("Unable to load menus");
      }
      return res.data;
    },
  });

  const rolesQuery = useQuery({
    queryKey: ["roles", "management", "employees"],
    queryFn: roleService.listEmployeeRoles,
  });
  const roles = useMemo(
    () => rolesQuery.data?.roles ?? [],
    [rolesQuery.data?.roles],
  );

  const { publicMenus, privateMenus, employeeMenus } = useMemo(() => {
    const employeeFlat = menusQuery.data?.employee ?? [];
    const customerFlat = menusQuery.data?.customer ?? [];
    const allFlat = [...employeeFlat, ...customerFlat];

    return {
      publicMenus: buildMenuTree(
        allFlat.filter((item) => item.visibility === "public"),
      ),
      privateMenus: buildMenuTree(
        allFlat.filter((item) => item.visibility === "private"),
      ),
      employeeMenus: buildMenuTree(
        employeeFlat.filter(
          (item) =>
            item.visibility === "private" && item.userType === "employee",
        ),
      ),
    };
  }, [menusQuery.data]);

  const publicCount = useMemo(() => countMenuNodes(publicMenus), [publicMenus]);
  const privateCount = useMemo(
    () => countMenuNodes(privateMenus),
    [privateMenus],
  );
  const totalCount = publicCount + privateCount;

  const publicPositions = useMemo(
    () => countMenuPositions(publicMenus),
    [publicMenus],
  );
  const privatePositions = useMemo(
    () => countMenuPositions(privateMenus),
    [privateMenus],
  );

  const isLoading = menusQuery.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Menu Management</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Activate or deactivate menus, assign them to roles, or copy menu
            access across roles.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            void menusQuery.refetch();
            void rolesQuery.refetch();
          }}
          disabled={menusQuery.isFetching || rolesQuery.isFetching}
        >
          {menusQuery.isFetching ? "Refreshing..." : "Refresh"}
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
          value={menusQuery.isPending ? "—" : publicCount}
          hint={`${publicPositions.sidebar} sidebar · ${publicPositions.topbar} topbar`}
          icon="Globe"
        />
        <StatsCard
          label="Private Menus"
          value={menusQuery.isPending ? "—" : privateCount}
          hint={`${privatePositions.sidebar} sidebar · ${privatePositions.topbar} topbar`}
          icon="ShieldCheck"
        />
      </div>

      <FilterTabs
        label="Menu management sections"
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: "status", label: "Active / Deactivate", count: totalCount },
          { id: "assign", label: "Assign to Roles" },
          { id: "copy", label: "Copy Role Menus" },
        ]}
      />

      {activeTab === "status" && (
        <MenuStatusSection
          publicMenus={publicMenus}
          privateMenus={privateMenus}
          isPending={isLoading}
        />
      )}

      {activeTab === "assign" && (
        <MenuAssignSection
          privateMenus={employeeMenus}
          roles={roles}
          rolesPending={rolesQuery.isPending}
        />
      )}

      {activeTab === "copy" && (
        <MenuCopySection roles={roles} rolesPending={rolesQuery.isPending} />
      )}
    </div>
  );
}
