import { getWorkspacePath, normalizeEmployeeRole, safeMenuPath } from "@/lib/auth/rbac";
import type { AuthUserRole } from "@/features/auth/types";
import type { MenuPosition, MenuTreeNode } from "./types";

/** Validate assigned employee menus; role assignment is enforced by the backend.
 * Keep URLs as fixed page paths until link rendering adds the current prefix. */
export function filterPrivateMenuTree(
  input: unknown,
  roleName: string | null | undefined,
  position?: MenuPosition,
  depth = 0,
): MenuTreeNode[] {
  const role = normalizeEmployeeRole(roleName);
  if (!role || !Array.isArray(input) || depth > 2) return [];

  return input.flatMap((value): MenuTreeNode[] => {
    if (!value || typeof value !== "object") return [];
    const menu = value as Partial<MenuTreeNode>;
    if (menu.visibility !== "private" || menu.userType !== "employee" ||
        (menu.position !== "sidebar" && menu.position !== "topbar") ||
        (position && menu.position !== position) ||
        typeof menu._id !== "string" || !menu._id ||
        typeof menu.label !== "string" || !menu.label.trim()) return [];

    const children = filterPrivateMenuTree(menu.children, role, position, depth + 1);
    const url = safeMenuPath(menu.url);
    // Topbar items may be commands (theme, sign out) rather than links.
    const action = menu.position === "topbar" && typeof menu.action === "string" ? menu.action.trim() : "";
    if (!url && !action && !children.length) return [];

    return [{
      _id: menu._id,
      label: menu.label.trim(),
      ...(typeof menu.icon === "string" ? { icon: menu.icon } : {}),
      ...(url ? { url } : {}),
      ...(action ? { action } : {}),
      position: menu.position,
      visibility: "private",
      userType: "employee",
      parent: typeof menu.parent === "string" ? menu.parent : null,
      level: depth as 0 | 1 | 2,
      sequence: typeof menu.sequence === "number" && Number.isFinite(menu.sequence) ? menu.sequence : 0,
      children,
    }];
  }).sort((a, b) => a.sequence - b.sequence);
}

export function menuContainsPath(menu: MenuTreeNode, pathname: string): boolean {
  const path = menu.url?.split(/[?#]/, 1)[0];
  return Boolean(path && (pathname === path || pathname.startsWith(`${path}/`))) ||
    menu.children.some(child => menuContainsPath(child, pathname));
}

/** Resolve only for display; cache and API data always retain fixed page paths. */
export function resolvePrivateMenuTree(menus: MenuTreeNode[], role?: AuthUserRole | null): MenuTreeNode[] {
  return menus.map(menu => ({ ...menu,
    ...(menu.url ? { url: getWorkspacePath(role, menu.url) } : {}),
    children: resolvePrivateMenuTree(menu.children, role),
  }));
}
