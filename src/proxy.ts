import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/cookies";
import { getAreaFromPathname } from "@/lib/auth/rbac";

// Only a fast cookie-presence check. The DAL verifies the session and role with
// the backend; unverified JWT claims must not redirect users away from login.
export function proxy(request: NextRequest) {
  if (getAreaFromPathname(request.nextUrl.pathname) && !request.cookies.get(ACCESS_TOKEN_COOKIE)?.value) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
