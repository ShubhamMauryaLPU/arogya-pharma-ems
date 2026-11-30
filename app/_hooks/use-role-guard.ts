"use client";

import { useAuth } from "@/app/_context/auth-context";
import type { RoleArea } from "@/app/_types";

export function useRoleGuard(requiredArea: RoleArea) {
  const { user, role, isAuthenticated, canAccess } = useAuth();

  return {
    user,
    role,
    isAuthenticated,
    isAuthorized: isAuthenticated && canAccess(requiredArea),
  };
}
