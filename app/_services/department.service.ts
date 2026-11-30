import { apiClient } from "@/app/_lib/api-client";
import type { Department } from "@/app/_types";

/** Department model exists in newBackend/src/module/department and awaits route mount. */
export const departmentService = {
  list: () =>
    apiClient<{ success: boolean; departments: Department[] }>(
      "/api/departments",
    ),
  create: (payload: Pick<Department, "name" | "label">) =>
    apiClient<{ success: boolean; department: Department }>(
      "/api/departments",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    ),
};
