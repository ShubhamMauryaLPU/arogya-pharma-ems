import { apiClient } from "@/lib/api/client";
import type { MenuListResponse, MenuPosition, MenuTreeNode } from "@/features/menus/types";

export const menuService = {
  getPrivateMenus: (position?: MenuPosition, signal?: AbortSignal) => {
    const query = position ? `?position=${position}` : "";
    return apiClient<MenuListResponse>(
      `/api/menus${query}`,
      { signal },
    );
  },

  getAdminPrivateMenus: (position?: MenuPosition, signal?: AbortSignal) => {
    const query = position ? `?position=${position}` : "";
    return apiClient<MenuListResponse>(
      `/api/menus/private${query}`,
      { signal },
    );
  },

  getPublicMenus: (position?: MenuPosition, signal?: AbortSignal) => {
    const query = position ? `?position=${position}` : "";
    return apiClient<MenuListResponse>(
      `/api/menus/public${query}`,
      { signal },
    );
  },

  createMenu: (payload: {
    label: string;
    icon?: string;
    url?: string;
    position?: "sidebar" | "topbar";
    visibility?: "public" | "private";
    userType?: "employee" | null;
    parent?: string | null;
    level?: 0 | 1 | 2;
    sequence?: number;
  }) =>
    apiClient<{ success: boolean; data: MenuTreeNode }>("/api/menus", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
