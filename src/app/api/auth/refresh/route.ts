import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/lib/auth/cookies";
import { createHash } from "node:crypto";
import { createAuthResponse } from "@/lib/auth/response";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";

import { fetchBackend } from "@/lib/api/backend";

type RefreshResult = { status: number; data: Record<string, unknown> };
const inFlight = new Map<string, Promise<RefreshResult>>();

async function renew(token: string): Promise<RefreshResult> {
  const key = createHash("sha256").update(token).digest("hex");
  const pending = inFlight.get(key);
  if (pending) return pending;
  const operation = (async () => {
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.AUTH_REFRESH, {
      method: "POST", body: JSON.stringify({ refreshToken: token }), signal: AbortSignal.timeout(8000),
    });
    if ([400, 401, 403].includes(upstream.status)) return { status: 401, data: { success: false, error: "Please sign in again." } };
    if (!upstream.ok) return { status: 503, data: { success: false, error: "Authentication service is temporarily unavailable. Please retry." } };
    const data = await upstream.json();
    if (!data || typeof data.accessToken !== "string" || typeof data.refreshToken !== "string") throw new Error("Invalid refresh response");
    return { status: upstream.status, data };
  })();
  inFlight.set(key, operation);
  void operation.then(() => inFlight.delete(key), () => inFlight.delete(key));
  return operation;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const cookieStore = await cookies();
    const cookieRefresh = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
    const rawBody = await request.text();
    let token = cookieRefresh;
    if (rawBody.trim()) {
      try {
        const input = JSON.parse(rawBody) as { refreshToken?: unknown };
        if (typeof input.refreshToken !== "string") return NextResponse.json({ success: false, error: "Invalid refresh request" }, { status: 400 });
        token = input.refreshToken;
      } catch { return NextResponse.json({ success: false, error: "Invalid refresh request" }, { status: 400 }); }
    }

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Refresh token required" },
        { status: 401 },
      );
    }

    const { data, status } = await renew(token);
    const response = createAuthResponse(data, status);
    if (status === 401) {
      response.cookies.delete(ACCESS_TOKEN_COOKIE);
      response.cookies.delete(REFRESH_TOKEN_COOKIE);
    }
    if (status === 503) response.headers.set("Retry-After", "3");
    return response;
  } catch {
    return NextResponse.json(
      { success: false, error: "Authentication service is temporarily unavailable. Please retry." },
      { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "3" } },
    );
  }
}
