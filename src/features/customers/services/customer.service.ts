import { apiClient } from "@/lib/api/client";
import type {
  Customer,
  CustomerDetailResponse,
  CustomersListResponse,
  UpdateCustomerInput,
} from "@/features/customers/types";

export const customerService = {
  list: (signal?: AbortSignal) =>
    apiClient<CustomersListResponse>("/api/customers", { signal }),

  getById: (id: string, signal?: AbortSignal) =>
    apiClient<CustomerDetailResponse>(
      `/api/customers/${encodeURIComponent(id)}`,
      { signal },
    ),

  update: (id: string, data: UpdateCustomerInput) =>
    apiClient<{ message?: string; user: Customer }>(
      `/api/customers/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    ),
};
