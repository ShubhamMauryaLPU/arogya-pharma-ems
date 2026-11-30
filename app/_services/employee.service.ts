import { apiClient } from "@/app/_lib/api-client";
import type {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from "@/app/_types";

export const employeeService = {
  list: () =>
    apiClient<{ success: boolean; count: number; employees: Employee[] }>(
      "/api/employees",
    ),

  getById: (id: string) =>
    apiClient<{ success: boolean; employee: Employee }>(
      `/api/employees/${id}`,
    ),

  create: (data: CreateEmployeeInput) =>
    apiClient<{ success: boolean; employee: Employee }>("/api/employees", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateEmployeeInput) =>
    apiClient<{ success: boolean; employee: Employee }>(
      `/api/employees/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    ),
};
