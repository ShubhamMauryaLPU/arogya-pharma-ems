import { apiClient } from "@/lib/api/client";
import type {
  ContinueLoginResponse,
  CurrentUserResponse,
  LoginResponse,
  VerifyOtpResponse,
} from "@/features/auth/types";

export const authService = {
  continueLogin: (identifier: string) =>
    apiClient<ContinueLoginResponse>("/api/auth/continue", {
      method: "POST",
      body: JSON.stringify({ identifier }),
    }),

  login: (identifier: string, password: string) =>
    apiClient<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    }),

  verifyOtp: (challengeId: string, code: string) =>
    apiClient<VerifyOtpResponse>("/api/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ challengeId, code }),
    }),

  logout: () =>
    apiClient<{ success: boolean; message: string }>("/api/auth/logout", {
      method: "POST",
    }),

  me: (signal?: AbortSignal) => apiClient<CurrentUserResponse>("/api/auth/me", { signal }),
};
