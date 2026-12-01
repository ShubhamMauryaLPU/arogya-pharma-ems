import { apiClient } from "@/lib/api/client";
import type {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from "@/features/employees/types";

export const employeeService = {
  list: (signal?: AbortSignal) =>
    apiClient<{ success: boolean; count: number; employees: Employee[] }>(
      "/api/employees",
      { signal },
    ),

  getById: (id: string, signal?: AbortSignal) =>
    apiClient<{ success: boolean; employee: Employee }>(
      `/api/employees/${encodeURIComponent(id)}`,
      { signal },
    ),

  create: (data: CreateEmployeeInput) =>
    apiClient<{ success: boolean; employee: Employee }>("/api/employees", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateEmployeeInput) =>
    apiClient<{ success: boolean; employee: Employee }>(
      `/api/employees/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    ),
};
