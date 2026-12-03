import { apiClient } from "@/lib/api/client";
import type { Company } from "@/features/company/types";

export const companyService = {
  get: (signal?: AbortSignal) =>
    apiClient<{ success: boolean; company: Company | null }>("/api/company", { signal }),
  update: (payload: Partial<Company>) =>
    apiClient<{ success: boolean; company: Company }>("/api/company", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};
