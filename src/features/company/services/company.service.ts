import { apiClient } from "@/lib/api/client";
import type { Company } from "@/features/company/types";

/** Company model exists in newBackend/src/module/company and awaits route mount. */
export const companyService = {
  get: () =>
    apiClient<{ success: boolean; company: Company | null }>("/api/company"),
  update: (payload: Partial<Company>) =>
    apiClient<{ success: boolean; company: Company }>("/api/company", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};
