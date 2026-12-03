import { apiClient } from "@/lib/api/client";
import type { Role } from "@/features/roles/types";

/** Proxied through authenticated route handlers; backend role routes are mounted. */
export const roleService = {
  list: () => apiClient<{ success: boolean; roles: Role[] }>("/api/roles"),
  listEmployeeRoles: () =>
    apiClient<{ success: boolean; roles: Role[] }>("/api/roles?scope=employees"),
  create: (payload: Partial<Role>) =>
    apiClient<{ success: boolean; role: Role }>("/api/roles", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
