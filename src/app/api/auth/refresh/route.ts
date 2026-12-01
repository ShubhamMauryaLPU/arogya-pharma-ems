import { REFRESH_TOKEN_COOKIE } from "@/lib/auth/cookies";
import { createAuthResponse } from "@/lib/auth/response";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";

import { fetchBackend } from "@/lib/api/backend";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const cookieRefresh = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
    const rawBody = await request.text();
    const body = rawBody || (cookieRefresh ? JSON.stringify({ refreshToken: cookieRefresh }) : "");

    if (!body) {
      return NextResponse.json(
        { success: false, error: "Refresh token required" },
        { status: 401 },
      );
    }

    const upstream = await fetchBackend(BACKEND_ENDPOINTS.AUTH_REFRESH, {
      method: "POST",
      body,
    });
    const data = (await upstream.json()) as {
      accessToken?: string;
      refreshToken?: string;
      [key: string]: unknown;
    };

    return createAuthResponse(data, upstream.status);
  } catch {
    return NextResponse.json(
      { success: false, error: "Authentication service unavailable" },
      { status: 502 },
    );
  }
}
