import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/lib/auth/cookies";
import { getTokenExpiry } from "@/lib/auth/token-expiry";
import { getAreaFromPathname } from "@/lib/auth/rbac";

// Only a fast cookie-presence check. The DAL verifies the session and role with
// the backend; unverified JWT claims must not redirect users away from login.
export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const publicPage = ["/", "/about", "/services", "/contact", "/login", "/verify-otp", "/forgot-password", "/session/renew"].includes(pathname);
  const expiry = accessToken ? getTokenExpiry(accessToken) : null;
  // Decoding exp only schedules renewal; it never authorizes a page or user.
  if (!publicPage && refreshToken && (!accessToken || (expiry !== null && expiry <= Math.floor(Date.now() / 1000)))) {
    const destination = new URL("/session/renew", request.url);
    destination.searchParams.set("returnTo", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(destination);
  }
  if (getAreaFromPathname(pathname) && !accessToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
