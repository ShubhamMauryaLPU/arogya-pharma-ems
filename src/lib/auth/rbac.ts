import {
  ALL_EMS_ROLES,
  AREA_ALLOWED_ROLES,
  ROLE_ALIASES,
  ROLE_HOME_ROUTES,
} from "@/config/roles";
import type { EmployeeRole, RoleArea } from "@/features/auth/types";

/**
 * Mirrors newBackend's normalizedRole() helper (AD -> admin, SA -> super_admin).
 * Rejects non-EMS roles such as customer / CUS.
 */
export function normalizeEmployeeRole(roleName?: string | null): EmployeeRole | null {
  if (!roleName) return null;
  const trimmed = roleName.trim();
  const alias = ROLE_ALIASES[trimmed.toUpperCase()];
  if (alias) return alias;

  const lower = trimmed.toLowerCase();
  return ALL_EMS_ROLES.find((role) => role === lower) ?? null;
}

export function canAccessArea(
  roleName: string | null | undefined,
  area: RoleArea,
): boolean {
  const role = normalizeEmployeeRole(roleName);
  if (!role) return false;
  return AREA_ALLOWED_ROLES[area].includes(role);
}

export function getRoleHomePath(roleName?: string | null): string {
  const role = normalizeEmployeeRole(roleName);
  if (!role) return "/login";
  return ROLE_HOME_ROUTES[role];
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
