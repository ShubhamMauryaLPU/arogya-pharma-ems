"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { canAccessArea, normalizeEmployeeRole } from "@/lib/auth/rbac";
import { authKeys } from "@/features/auth/queries/auth-options";
import { useCurrentUser, useLogin, useLogout, useVerifyOtp } from "@/features/auth/queries/use-auth";
import { clearPersistedPrivateMenus } from "@/features/menus/queries/menu-cache-persistence";
import type { AuthUser, EmployeeRole, RoleArea, LoginResponse } from "@/features/auth/types";

interface AuthContextValue {
  user: AuthUser | null;
  role: EmployeeRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSubmitting: boolean;
  error: Error | null;
  canAccess: (area: RoleArea) => boolean;
  login: (identifier: string, password: string) => Promise<LoginResponse>;
  verifyOtp: (challengeId: string, code: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ initialUser, children }: {
  initialUser?: AuthUser;
  children: ReactNode;
}) {
  const client = useQueryClient();
  const session = useCurrentUser(initialUser);
  const user = session.data ?? initialUser ?? null;
  const role = normalizeEmployeeRole(user?.role?.name);

  useEffect(() => {
    if (!initialUser) return;
    const cached = client.getQueryData<AuthUser | null>(authKeys.session);
    if (
      cached?.id !== initialUser.id ||
      cached?.role?.name !== initialUser.role?.name ||
      cached?.role?.menuBasePath !== initialUser.role?.menuBasePath
    ) {
      client.setQueryData(authKeys.session, initialUser);
    }
  }, [client, initialUser]);

  const loginMutation = useLogin();
  const otpMutation = useVerifyOtp();
  const logoutMutation = useLogout();

  return (
    <AuthContext value={{
      user,
      role,
      isAuthenticated: !!user,
      isLoading: Boolean(initialUser) && session.isPending,
      isSubmitting: loginMutation.isPending || otpMutation.isPending || logoutMutation.isPending,
      error: session.error,
      canAccess: (area) => canAccessArea(role, area),
      login: (identifier, password) => loginMutation.mutateAsync({ identifier, password }),
      verifyOtp: (challengeId, code) => otpMutation.mutateAsync({ challengeId, code }),
      logout: async () => {
        await logoutMutation.mutateAsync();
        // Discard Next's route cache after the server clears the cookies.
        window.location.replace("/login");
      },
      refreshUser: async () => {
        const result = await session.refetch();
        if (result.error) throw result.error;
        const nextUser = result.data ?? null;
        if (initialUser) {
          if (!nextUser) {
            client.clear();
            clearPersistedPrivateMenus();
            window.location.replace("/login");
          } else if (
            nextUser.id !== initialUser.id ||
            nextUser.role.name !== initialUser.role.name ||
            nextUser.role.menuBasePath !== initialUser.role.menuBasePath
          ) {
            // Re-run server authorization and discard data when identity or permissions change.
            client.clear();
            clearPersistedPrivateMenus();
            window.location.reload();
          }
        }
        return nextUser;
      },
    }}>
      {children}
    </AuthContext>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
