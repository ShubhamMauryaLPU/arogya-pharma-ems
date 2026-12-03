import { apiClient } from "@/lib/api/client";
import type {
  AllMenusResponse,
  AssignMenusInput,
  CopyRoleMenusInput,
  MenuListResponse,
  MenuPosition,
  MenuTreeNode,
} from "@/features/menus/types";

export const menuService = {
  getAllMenus: (signal?: AbortSignal) =>
    apiClient<AllMenusResponse>("/api/menus/all", { signal }),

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

  updateMenuStatus: (id: string, isActive: boolean) =>
    apiClient<{ success: boolean; data?: MenuTreeNode; message?: string }>(
      `/api/menus/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      },
    ),

  assignMenus: (payload: AssignMenusInput) =>
    apiClient<{ success: boolean; message?: string }>("/api/menus/assign", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  copyRoleMenus: (payload: CopyRoleMenusInput) =>
    apiClient<{ success: boolean; message?: string }>("/api/menus/copy", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
