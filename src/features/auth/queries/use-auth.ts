"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { currentUserOptions, loginOptions, logoutOptions, verifyOtpOptions } from "./auth-options";
import type { AuthUser } from "@/features/auth/types";

export function useCurrentUser(initialUser?: AuthUser) {
  return useQuery({
    ...currentUserOptions(initialUser),
    // Server layouts (RoleShell / GuestOnly) already verify the session via DAL.
    // Avoid client-side /api/auth/me polling or firing on unauthenticated routes.
    enabled: Boolean(initialUser),
  });
}

export function useLogin() {
  return useMutation(loginOptions(useQueryClient()));
}

export function useVerifyOtp() {
  return useMutation(verifyOtpOptions(useQueryClient()));
}

export function useLogout() {
  return useMutation(logoutOptions(useQueryClient()));
}
