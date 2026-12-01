import { apiClient } from "@/lib/api/client";
import type { Role } from "@/features/roles/types";

/** Role routes exist in newBackend/src/module/role and await app.ts mount. */
export const roleService = {
  list: () => apiClient<{ success: boolean; roles: Role[] }>("/api/roles"),
  create: (payload: Partial<Role>) =>
    apiClient<{ success: boolean; role: Role }>("/api/roles", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
