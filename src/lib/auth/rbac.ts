import {
  AREA_ALLOWED_ROLES,
  ROLE_ALIASES,
} from "@/config/roles";
import type { AuthUserRole, EmployeeRole, RoleArea } from "@/features/auth/types";

/**
 * Recognize privileged aliases but allow database-defined employee roles.
 * Callers must also verify userType === employee against the backend session.
 */
export function normalizeEmployeeRole(roleName?: string | null): EmployeeRole | null {
  if (typeof roleName !== "string") return null;
  const trimmed = roleName.trim();
  if (!trimmed || trimmed.length > 200 || ["customer", "cus"].includes(trimmed.toLowerCase())) return null;
  const alias = ROLE_ALIASES[trimmed.toUpperCase()];
  if (alias) return alias;

  const lower = trimmed.toLowerCase();
  return lower;
}

export function canAccessArea(
  roleName: string | null | undefined,
  area: RoleArea,
): boolean {
  const role = normalizeEmployeeRole(roleName);
  if (!role) return false;
  if (area === "employee" || area === "common") return true;
  return AREA_ALLOWED_ROLES[area].includes(role);
}

export function getWorkspaceBasePath(role?: AuthUserRole | null): string | null {
  const prefix = role?.menuBasePath;
  if (prefix == null || prefix === "/") return "";
  return typeof prefix === "string" && prefix.length <= 200 &&
    /^\/(?:[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*)$/.test(prefix) ? prefix : null;
}

export function safeMenuPath(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return;
  let decoded = value;
  try {
    for (let i = 0; i < 3; i++) {
      if (/[\u0000-\u0020\u007f\\]/.test(decoded) || decoded.startsWith("//") ||
          decoded.split(/[?#]/, 1)[0].split("/").some(segment => segment === "." || segment === "..")) return;
      const next = decodeURIComponent(decoded);
      if (next === decoded) return value;
      decoded = next;
    }
  } catch { return; }
}

export function getWorkspacePath(role: AuthUserRole | null | undefined, path: string): string {
  const prefix = getWorkspaceBasePath(role);
  const local = safeMenuPath(path);
  if (prefix === null || !local) return "/unauthorized";
  // Also tolerate already resolved links without adding the prefix twice.
  if (prefix && (local === prefix || local.startsWith(`${prefix}/`))) return local;
  return `${prefix}${local}`;
}

export function getRoleHomePath(role?: AuthUserRole | string | null): string {
  if (!role || !normalizeEmployeeRole(typeof role === "string" ? role : role.name)) return "/login";
  return getWorkspacePath(typeof role === "string" ? { name: role, label: role, menuBasePath: "/employee" } : role, "/dashboard");
}

export function getAreaFromPathname(pathname: string): RoleArea | null {
  if (pathname === "/superadmin" || pathname.startsWith("/superadmin/")) {
    return "superadmin";
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return "admin";
  }
  if (pathname === "/employee" || pathname.startsWith("/employee/")) {
    return "employee";
  }
  if (
    pathname === "/dashboard" ||
    pathname === "/profile" ||
    pathname.startsWith("/profile/") ||
    pathname === "/security" ||
    pathname.startsWith("/security/") ||
    pathname === "/unauthorized"
  ) {
    return "common";
  }
  return null;
}
