"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { canAccessArea, normalizeEmployeeRole } from "@/app/_lib/rbac";
import type { AuthUser, EmployeeRole, RoleArea } from "@/app/_types";

interface AuthContextValue {
  user: AuthUser | null;
  role: EmployeeRole | null;
  isAuthenticated: boolean;
  setUser: (user: AuthUser | null) => void;
  canAccess: (area: RoleArea) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({
  initialUser = null,
  children,
}: {
  initialUser?: AuthUser | null;
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const role = normalizeEmployeeRole(user?.role?.name);

  return (
    <AuthContext
      value={{
        user,
        role,
        isAuthenticated: !!user,
        setUser,
        canAccess: (area) => canAccessArea(role, area),
      }}
    >
      {children}
    </AuthContext>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
