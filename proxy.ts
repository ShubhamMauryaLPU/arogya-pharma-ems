import { NextResponse, type NextRequest } from "next/server";
import { PUBLIC_AUTH_ROUTES } from "@/app/_constants/roles";
import { ACCESS_TOKEN_COOKIE } from "@/app/_lib/auth-cookies";
import {
  canAccessArea,
  getAreaFromPathname,
  getRoleHomePath,
  normalizeEmployeeRole,
} from "@/app/_lib/rbac";

interface JwtClaimsPreview {
  role?: string;
  exp?: number;
  username?: string | null;
}

/**
 * Optimistic JWT claim read for Proxy redirect routing only.
 * Full signature & account state verification always runs in app/_lib/dal.ts and newBackend.
 */
function readTokenPreview(token: string | undefined): JwtClaimsPreview | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const parsed = JSON.parse(atob(padded)) as JwtClaimsPreview;
    if (typeof parsed.exp === "number" && parsed.exp * 1000 <= Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const claims = readTokenPreview(token);
  const role = normalizeEmployeeRole(claims?.role);

  const isPublicAuth = PUBLIC_AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  const targetArea = getAreaFromPathname(pathname);

  if (isPublicAuth && role) {
    return NextResponse.redirect(new URL(getRoleHomePath(role), request.url));
  }

  if (targetArea) {
    if (!claims || !role) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!canAccessArea(role, targetArea)) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
