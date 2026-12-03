import type { AuthUserRole } from "@/features/auth/types";
import { getWorkspaceBasePath, safeMenuPath } from "@/lib/auth/rbac";

export function getWorkspacePagePath(role: AuthUserRole, pathname: string): string | null {
  const prefix = getWorkspaceBasePath(role);
  if (prefix === null || !safeMenuPath(pathname)) return null;
  if (!prefix) return pathname;
  if (pathname === prefix) return "/";
  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : null;
}

export function isPageWithinMenu(pagePath: string, menuPath: string): boolean {
  const path = safeMenuPath(menuPath)?.split(/[?#]/, 1)[0];
  return Boolean(path && (pagePath === path || (path !== "/" && pagePath.startsWith(`${path}/`))));
}
