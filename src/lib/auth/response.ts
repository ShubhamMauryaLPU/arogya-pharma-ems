import "server-only";

import { NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE, AUTH_COOKIE_OPTIONS, REFRESH_TOKEN_COOKIE } from "@/lib/auth/cookies";
import { tokenCookieMaxAge } from "@/lib/auth/token-expiry";

/** Keep credentials in HttpOnly cookies, never in browser-readable JSON. */
export function createAuthResponse(data: Record<string, unknown>, status: number) {
  const { accessToken, refreshToken, ...publicData } = data;
  const response = NextResponse.json(publicData, { status });
  response.headers.set("Cache-Control", "no-store");
  if (status >= 200 && status < 300) {
    if (typeof accessToken === "string") {
      response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, { ...AUTH_COOKIE_OPTIONS, maxAge: tokenCookieMaxAge(accessToken, 60 * 15) });
    }
    if (typeof refreshToken === "string") {
      response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, { ...AUTH_COOKIE_OPTIONS, maxAge: tokenCookieMaxAge(refreshToken, 60 * 60 * 24 * 7) });
    }
  }
  return response;
}
