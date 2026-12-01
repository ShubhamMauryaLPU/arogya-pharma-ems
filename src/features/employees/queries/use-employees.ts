"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { employeeService } from "@/features/employees/services/employee.service";
import type { CreateEmployeeInput, UpdateEmployeeInput } from "@/features/employees/types";

export const employeeKeys = {
  all: ["employees"] as const,
  list: (userId?: string, role?: string | null) => ["employees", userId, role, "list"] as const,
  detail: (id: string, userId?: string, role?: string | null) => ["employees", userId, role, "detail", id] as const,
};

export function useEmployees() {
  const { user, role, canAccess } = useAuth();
  return useQuery({
    queryKey: employeeKeys.list(user?.id, role),
    queryFn: ({ signal }) => employeeService.list(signal),
    enabled: canAccess("admin"),
  });
}

export function useEmployee(id: string) {
  const { user, role, canAccess } = useAuth();
  return useQuery({
    queryKey: employeeKeys.detail(id, user?.id, role),
    queryFn: ({ signal }) => employeeService.getById(id, signal),
    enabled: !!id && canAccess("admin"),
  });
}

export function useCreateEmployee() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEmployeeInput) => employeeService.create(input),
    onSuccess: () => client.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}

export function useUpdateEmployee() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEmployeeInput }) => employeeService.update(id, input),
    onSuccess: () => client.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}
