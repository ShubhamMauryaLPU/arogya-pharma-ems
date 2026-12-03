import { safeMenuPath } from "./rbac";

export function safeSessionReturnPath(value: unknown): string {
  const path = safeMenuPath(value);
  if (!path) return "/dashboard";
  const pathname = path.split(/[?#]/, 1)[0];
  if (["/login", "/verify-otp", "/forgot-password", "/session/renew"].some(route => pathname === route || pathname.startsWith(`${route}/`)) ||
      pathname === "/api" || pathname.startsWith("/api/") || pathname.startsWith("/_next/")) return "/dashboard";
  return path;
}
