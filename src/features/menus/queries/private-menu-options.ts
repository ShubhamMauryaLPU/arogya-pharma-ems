import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { normalizeEmployeeRole } from "@/lib/auth/rbac";
import { filterPrivateMenuTree } from "../private-navigation";
import { menuService } from "../services/menu.service";
import type { AuthUser, EmployeeRole } from "@/features/auth/types";
import type { MenuPosition } from "../types";

export const PRIVATE_MENU_STALE_TIME = 60 * 60_000;
export const PRIVATE_MENU_GC_TIME = 2 * 60 * 60_000;
const MENU_POSITIONS: readonly MenuPosition[] = ["sidebar", "topbar"];

export const menuKeys = {
  all: ["menus"] as const,
  privateAll: ["menus", "private"] as const,
  private: (userId?: string, role?: EmployeeRole | null, position: MenuPosition = "sidebar", menuBasePath: string | null = null) =>
    ["menus", "private", userId, role, position, menuBasePath] as const,
};

export function privateMenuOptions(userId?: string, role?: EmployeeRole | null, position: MenuPosition = "sidebar", menuBasePath: string | null = null) {
  return queryOptions({
    queryKey: menuKeys.private(userId, role, position, menuBasePath),
    queryFn: async ({ signal }) => {
      const result = await menuService.getPrivateMenus(position, signal);
      if (!result.success || !Array.isArray(result.data)) throw new Error("Unable to load navigation");
      return filterPrivateMenuTree(result.data, role, position);
    },
    enabled: Boolean(userId && role),
    staleTime: PRIVATE_MENU_STALE_TIME,
    gcTime: PRIVATE_MENU_GC_TIME,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

/** Preload sidebar and topbar menus into the cache right as a user signs in. */
export async function prefetchPrivateMenus(client: QueryClient, user?: AuthUser | null) {
  const role = normalizeEmployeeRole(user?.role?.name);
  if (!user?.id || !role) return;

  await Promise.all(
    MENU_POSITIONS.map((position) =>
      client.prefetchQuery({
        ...privateMenuOptions(user.id, role, position, user.role.menuBasePath ?? null),
        retry: false,
      }),
    ),
  );
}
