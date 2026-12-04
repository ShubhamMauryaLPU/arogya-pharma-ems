"use client";

import { useState, type FormEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { WorkspaceLink } from "@/components/auth/workspace-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePrivateMenus } from "@/features/menus/queries/use-private-menus";
import type { MenuTreeNode } from "@/features/menus/types";
import { roleService } from "../services/role.service";

function flatten(nodes: MenuTreeNode[]): MenuTreeNode[] {
  return nodes.flatMap(node => [node, ...flatten(node.children)]);
}

export function RoleDirectory() {
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["roles", user?.id], queryFn: roleService.list });
  if (query.isPending) {
    return (
      <div role="status" aria-label="Loading roles" className="space-y-2.5">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-10 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900"
          />
        ))}
      </div>
    );
  }
  if (query.isError) return <p role="alert">{query.error.message}</p>;
  return <div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead><tr><th className="p-2">Role</th><th className="p-2">Workspace prefix</th><th className="p-2">Menus</th><th className="p-2">Login</th></tr></thead>
    <tbody>{query.data.roles.map(role => <tr key={role._id} className="border-t border-zinc-200 dark:border-zinc-800">
      <td className="p-2">{role.label} <span className="text-zinc-500">({role.name})</span></td>
      <td className="p-2">{role.menuBasePath ?? "/"}</td><td className="p-2">{role.menus?.length ?? 0}</td>
      <td className="p-2">{role.loginEnabled ? "Enabled" : "Disabled"}</td>
    </tr>)}</tbody>
  </table></div>;
}

export function RoleForm() {
  const { user } = useAuth();
  const client = useQueryClient();
  const sidebar = usePrivateMenus("sidebar");
  const topbar = usePrivateMenus("topbar");
  const menus = [...new Map([...flatten(sidebar.data ?? []), ...flatten(topbar.data ?? [])].map(menu => [menu._id, menu])).values()];
  const [selected, setSelected] = useState<string[]>([]);
  const [created, setCreated] = useState(false);
  const mutation = useMutation({ mutationFn: roleService.create, onSuccess: async () => {
    setCreated(true);
    await client.invalidateQueries({ queryKey: ["roles", user?.id] });
  } });
  function toggle(menu: MenuTreeNode, checked: boolean) {
    setSelected(current => {
      const ids = new Set(current);
      if (checked) {
        let node: MenuTreeNode | undefined = menu;
        const visited = new Set<string>();
        while (node && !visited.has(node._id)) {
          visited.add(node._id); ids.add(node._id);
          const parent: string | null = node.parent;
          node = menus.find(candidate => candidate._id === parent);
        }
      } else {
        const descendants = flatten([menu]);
        for (const node of descendants) ids.delete(node._id);
      }
      return [...ids];
    });
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setCreated(false);
    try {
      await mutation.mutateAsync({ name: String(form.get("name")).trim(), label: String(form.get("label")).trim(),
        menuBasePath: String(form.get("menuBasePath")).trim() || null, loginEnabled: form.has("loginEnabled"), menus: selected });
    } catch { /* The mutation error is rendered below. */ }
  }
  if (created) return <div role="status" className="space-y-3"><p>Role created with the selected menus.</p><WorkspaceLink href="/roles" className="underline">View roles</WorkspaceLink></div>;
  return <form onSubmit={submit} className="max-w-2xl space-y-5">
    <Input id="role-name" name="name" label="Role name" required maxLength={200} />
    <Input id="role-label" name="label" label="Display label" required />
    <Input id="role-base-path" name="menuBasePath" label="Workspace prefix" placeholder="/front-desk" maxLength={200}
      pattern="/(?:[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*)?" title="Use / or a path such as /front-desk, without a trailing slash" />
    <p className="text-sm text-zinc-500">The prefix combines with shared page paths, such as /dashboard. Leave empty to use root-level paths.</p>
    <label className="flex gap-2"><input type="checkbox" name="loginEnabled" /> Allow employee login</label>
    <fieldset className="space-y-2"><legend className="mb-2 font-semibold">Assigned menus</legend>
      {(sidebar.isPending || topbar.isPending) && <p role="status">Loading menus...</p>}
      {(sidebar.isError || topbar.isError) && <p role="alert">Menus could not be loaded. Retry before assigning menus.</p>}
      {menus.map(menu => <label key={menu._id} className="flex items-start gap-2 text-sm" style={{ paddingLeft: `${menu.level}rem` }}>
        <input type="checkbox" checked={selected.includes(menu._id)} onChange={event => toggle(menu, event.target.checked)} />
        <span>{menu.label} <small className="text-zinc-500">({menu.position})</small></span>
      </label>)}
    </fieldset>
    {mutation.isError && <p role="alert" className="text-sm text-red-600">{mutation.error.message}</p>}
    <Button type="submit" disabled={mutation.isPending || sidebar.isPending || topbar.isPending || sidebar.isError || topbar.isError}>
      {mutation.isPending ? "Creating role..." : "Create role"}
    </Button>
  </form>;
}
