"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Input } from "@/components/ui/input";
import { menuKeys } from "@/features/menus/queries/private-menu-options";
import { menuService } from "@/features/menus/services/menu.service";
import {
  collectAncestorIds,
  collectSubtreeIds,
  filterMenuTreeBySearch,
  flattenMenus,
} from "@/features/menus/utils/menu-tree";
import type { MenuTreeNode } from "@/features/menus/types";
import type { Role } from "@/features/roles/types";

type AssignMode = "single" | "bulk";

function toggleId(list: readonly string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

function MenuTreeCheckboxNode({
  menu,
  selectedIds,
  disabled,
  onToggle,
}: {
  menu: MenuTreeNode;
  selectedIds: readonly string[];
  disabled: boolean;
  onToggle: (menu: MenuTreeNode, checked: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const children = menu.children ?? [];
  const hasChildren = children.length > 0;
  const isParent = menu.level === 0;
  const checked = selectedIds.includes(menu._id);

  return (
    <li
      className={
        isParent
          ? "rounded-lg border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950"
          : ""
      }
    >
      <div className="flex items-center justify-between gap-2 rounded-md px-1.5 py-1 hover:bg-zinc-50 dark:hover:bg-zinc-900">
        <div className="flex min-w-0 items-center gap-2">
          {hasChildren ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={expanded ? `Collapse ${menu.label}` : `Expand ${menu.label}`}
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex size-5 shrink-0 items-center justify-center rounded text-zinc-500 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <svg
                width="12"
                height="12"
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
            <span className="inline-block w-5 shrink-0 text-center text-xs text-zinc-400">
              {isParent ? "" : "└"}
            </span>
          )}

          <label className="flex min-w-0 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => onToggle(menu, event.target.checked)}
              disabled={disabled}
            />
            <span className={`truncate ${isParent ? "font-semibold" : "font-medium"}`}>
              {menu.label}
            </span>
          </label>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isParent && hasChildren && (
            <Badge tone="neutral">{children.length} sub</Badge>
          )}
          <Badge tone="neutral">{menu.position}</Badge>
        </div>
      </div>

      {hasChildren && expanded && (
        <ul className="ml-5 mt-1 space-y-1 border-l-2 border-teal-500/25 pl-2.5 dark:border-teal-400/25">
          {children.map((child) => (
            <MenuTreeCheckboxNode
              key={child._id}
              menu={child}
              selectedIds={selectedIds}
              disabled={disabled}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function MenuAssignSection({
  privateMenus,
  roles,
  rolesPending,
}: {
  privateMenus: readonly MenuTreeNode[];
  roles: readonly Role[];
  rolesPending: boolean;
}) {
  const client = useQueryClient();
  const [mode, setMode] = useState<AssignMode>("single");
  const [singleRoleId, setSingleRoleId] = useState("");
  const [bulkRoleIds, setBulkRoleIds] = useState<string[]>([]);
  const [selectedMenuIds, setSelectedMenuIds] = useState<string[]>([]);
  const [roleSearch, setRoleSearch] = useState("");
  const [menuSearch, setMenuSearch] = useState("");
  const [feedback, setFeedback] = useState<{ tone: "status" | "alert"; message: string } | null>(null);

  const allMenuIds = useMemo(() => flattenMenus(privateMenus).map((menu) => menu._id), [privateMenus]);
  const visibleMenus = useMemo(
    () => filterMenuTreeBySearch(privateMenus, menuSearch),
    [privateMenus, menuSearch],
  );

  const filteredRoles = useMemo(() => {
    const term = roleSearch.trim().toLowerCase();
    if (!term) return roles;
    return roles.filter(
      (role) =>
        role.label.toLowerCase().includes(term) ||
        role.name.toLowerCase().includes(term),
    );
  }, [roles, roleSearch]);

  const assignMutation = useMutation({
    mutationFn: menuService.assignMenus,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: menuKeys.all }),
        client.invalidateQueries({ queryKey: ["roles"] }),
      ]);
    },
  });

  function handleSingleRoleChange(roleId: string) {
    setSingleRoleId(roleId);
    const matched = roles.find((role) => role._id === roleId);
    if (matched?.menus) {
      setSelectedMenuIds(matched.menus);
    }
  }

  function handleMenuToggle(menu: MenuTreeNode, checked: boolean) {
    setSelectedMenuIds((current) => {
      const next = new Set(current);
      if (checked) {
        for (const id of collectSubtreeIds(menu)) next.add(id);
        for (const id of collectAncestorIds(menu._id, privateMenus)) next.add(id);
      } else {
        for (const id of collectSubtreeIds(menu)) next.delete(id);
      }
      return [...next];
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const roleIds = mode === "single" ? (singleRoleId ? [singleRoleId] : []) : bulkRoleIds;
    if (!roleIds.length) {
      setFeedback({ tone: "alert", message: "Select at least one role." });
      return;
    }
    if (!selectedMenuIds.length) {
      setFeedback({ tone: "alert", message: "Select at least one menu to assign." });
      return;
    }

    try {
      await assignMutation.mutateAsync({ roleIds, menuIds: selectedMenuIds });
      setFeedback({
        tone: "status",
        message: `Assigned ${selectedMenuIds.length} menu(s) to ${roleIds.length} role(s).`,
      });
    } catch (err) {
      setFeedback({
        tone: "alert",
        message: err instanceof Error ? err.message : "Unable to assign menus.",
      });
    }
  }

  return (
    <Card
      title="Assign Menus to Roles"
      description="Provide private employee menus to a single role or multiple roles at once."
      action={
        <FilterTabs
          label="Assignment mode"
          value={mode}
          onChange={(next) => {
            setMode(next);
            setFeedback(null);
          }}
          tabs={[
            { id: "single", label: "Single Assign" },
            { id: "bulk", label: "Bulk Assign" },
          ]}
        />
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">
                {mode === "single" ? "1. Select Role" : `1. Select Roles (${bulkRoleIds.length})`}
              </h3>
              {mode === "bulk" && roles.length > 0 && (
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                    onClick={() => setBulkRoleIds(filteredRoles.map((role) => role._id))}
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    className="font-medium text-zinc-500 hover:underline dark:text-zinc-400"
                    onClick={() => setBulkRoleIds([])}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {rolesPending ? (
              <p role="status" className="text-sm text-zinc-500 dark:text-zinc-400">
                Loading roles...
              </p>
            ) : mode === "single" ? (
              <select
                id="single-assign-role"
                aria-label="Select role"
                value={singleRoleId}
                onChange={(event) => handleSingleRoleChange(event.target.value)}
                disabled={assignMutation.isPending}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
              >
                <option value="">Choose a role...</option>
                {roles.map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.label} ({role.name})
                  </option>
                ))}
              </select>
            ) : (
              <div className="space-y-2">
                <Input
                  id="bulk-role-search"
                  aria-label="Filter roles"
                  placeholder="Search roles..."
                  value={roleSearch}
                  onChange={(event) => setRoleSearch(event.target.value)}
                />
                <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
                  {!filteredRoles.length ? (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">No roles found.</p>
                  ) : (
                    filteredRoles.map((role) => (
                      <label
                        key={role._id}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <input
                            type="checkbox"
                            checked={bulkRoleIds.includes(role._id)}
                            onChange={() => setBulkRoleIds((prev) => toggleId(prev, role._id))}
                            disabled={assignMutation.isPending}
                          />
                          <span className="truncate font-medium">{role.label}</span>
                        </span>
                        <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {role.name} · {role.menus?.length ?? 0} menus
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">2. Select Menus ({selectedMenuIds.length})</h3>
              {allMenuIds.length > 0 && (
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                    onClick={() => setSelectedMenuIds(allMenuIds)}
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    className="font-medium text-zinc-500 hover:underline dark:text-zinc-400"
                    onClick={() => setSelectedMenuIds([])}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <Input
              id="assign-menu-search"
              aria-label="Filter menus"
              placeholder="Search parent or child menus..."
              value={menuSearch}
              onChange={(event) => setMenuSearch(event.target.value)}
            />

            <div className="max-h-80 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50/50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/30">
              {!visibleMenus.length ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">No private menus available.</p>
              ) : (
                <ul className="space-y-2">
                  {visibleMenus.map((menu) => (
                    <MenuTreeCheckboxNode
                      key={menu._id}
                      menu={menu}
                      selectedIds={selectedMenuIds}
                      disabled={assignMutation.isPending}
                      onToggle={handleMenuToggle}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>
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

        <Button type="submit" disabled={assignMutation.isPending || rolesPending}>
          {assignMutation.isPending
            ? "Assigning..."
            : mode === "single"
              ? "Assign Menus"
              : `Bulk Assign (${bulkRoleIds.length} selected)`}
        </Button>
      </form>
    </Card>
  );
}
