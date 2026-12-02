import type { EmployeeRole } from "@/features/auth/types";
import { normalizeEmployeeRole } from "@/lib/auth/rbac";
import type { MenuPosition, MenuTreeNode } from "./types";

const workspaces: Record<EmployeeRole, string> = {
  admin: "/admin",
  super_admin: "/admin",
  pharmacist: "/pharmacist",
  doctor: "/doctor",
  delivery_partner: "/delivery",
  staff: "/staff",
};

function allowedMenuUrl(value: unknown, role: EmployeeRole): string | undefined {
  if (typeof value !== "string") return;
  const url = value.trim();
  // Menu visibility is presentation; layouts and APIs still enforce access.
  if (!url.startsWith("/") || url.startsWith("//") || /[\u0000-\u001f\u007f\\]/.test(url)) return;
  const path = new URL(url, "https://menu.local").pathname;
  const workspace = workspaces[role];
  if (path === workspace || path.startsWith(`${workspace}/`)) return url;
  if (path === "/profile" || path === "/security") return url;
}

/** Prune the mixed-role backend response without mutating its menu tree. */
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
    const url = allowedMenuUrl(menu.url, role);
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
