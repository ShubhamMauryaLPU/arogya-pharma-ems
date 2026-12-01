"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { currentUserOptions, loginOptions, logoutOptions, verifyOtpOptions } from "./auth-options";
import type { AuthUser } from "@/features/auth/types";

export function useCurrentUser(initialUser?: AuthUser) {
  return useQuery(currentUserOptions(initialUser));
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
