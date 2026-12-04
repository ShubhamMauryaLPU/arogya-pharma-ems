"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { companyService } from "@/features/company/services/company.service";
import type { CompanyUpdate } from "@/features/company/types";

export const companyKeys = {
  all: ["company"] as const,
  detail: (userId?: string, role?: string | null) => ["company", userId, role] as const,
};

export function useCompany() {
  const { user, role, canAccess } = useAuth();
  return useQuery({
    queryKey: companyKeys.detail(user?.id, role),
    queryFn: async ({ signal }) => {
      const result = await companyService.get(signal);
      if (!result.success) throw new Error("Unable to load company");
      return result.company;
    },
    enabled: canAccess("admin"),
  });
}

export function useUpdateCompany() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CompanyUpdate) => {
      const result = await companyService.update(payload);
      if (!result.success) throw new Error("Unable to update company");
      return result.company;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: companyKeys.all }),
  });
}
