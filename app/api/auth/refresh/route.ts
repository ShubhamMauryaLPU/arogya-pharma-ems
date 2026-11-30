import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/app/_constants/navigation";
import {
  ACCESS_TOKEN_COOKIE,
  AUTH_COOKIE_OPTIONS,
  REFRESH_TOKEN_COOKIE,
} from "@/app/_lib/auth-cookies";
import { fetchBackend } from "@/app/_lib/backend";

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

    const response = NextResponse.json(data, { status: upstream.status });
    if (upstream.ok && data.accessToken) {
      response.cookies.set(ACCESS_TOKEN_COOKIE, data.accessToken, {
        ...AUTH_COOKIE_OPTIONS,
        maxAge: 60 * 15,
      });
    }
    if (upstream.ok && data.refreshToken) {
      response.cookies.set(REFRESH_TOKEN_COOKIE, data.refreshToken, {
        ...AUTH_COOKIE_OPTIONS,
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return response;
  } catch {
    return NextResponse.json(
      { success: false, error: "Authentication service unavailable" },
      { status: 502 },
    );
  }
}
