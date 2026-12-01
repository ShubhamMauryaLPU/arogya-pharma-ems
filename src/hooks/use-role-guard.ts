"use client";

import { useAuth } from "@/context/auth-context";
import type { RoleArea } from "@/features/auth/types";

export function useRoleGuard(requiredArea: RoleArea) {
  const { user, role, isAuthenticated, canAccess } = useAuth();

  return {
    user,
    role,
    isAuthenticated,
    isAuthorized: isAuthenticated && canAccess(requiredArea),
  };
}
