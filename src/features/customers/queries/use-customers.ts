"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { customerService } from "@/features/customers/services/customer.service";

export const customerKeys = {
  all: ["customers"] as const,
  list: (userId?: string) => ["customers", "list", userId] as const,
};

export function useCustomers() {
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: customerKeys.list(user?.id),
    queryFn: async ({ signal }) => {
      const result = await customerService.list(signal);
      if (!result.success) throw new Error("Unable to load customers");
      return result.customers;
    },
    enabled: isAuthenticated,
  });
}
