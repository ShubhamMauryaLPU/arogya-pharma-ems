import { queryOptions } from "@tanstack/react-query";
import { filterPrivateMenuTree } from "../private-navigation";
import { menuService } from "../services/menu.service";
import type { EmployeeRole } from "@/features/auth/types";
import type { MenuPosition } from "../types";

export const menuKeys = {
  private: (userId?: string, role?: EmployeeRole | null, position: MenuPosition = "sidebar") =>
    ["menus", "private", userId, role, position] as const,
};

export function privateMenuOptions(userId?: string, role?: EmployeeRole | null, position: MenuPosition = "sidebar") {
  return queryOptions({
    queryKey: menuKeys.private(userId, role, position),
    queryFn: async ({ signal }) => {
      const result = await menuService.getPrivateMenus(position, signal);
      if (!result.success || !Array.isArray(result.data)) throw new Error("Unable to load navigation");
      return filterPrivateMenuTree(result.data, role, position);
    },
    enabled: Boolean(userId && role),
  });
}
