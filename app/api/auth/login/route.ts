import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/app/_constants/navigation";
import {
  ACCESS_TOKEN_COOKIE,
  AUTH_COOKIE_OPTIONS,
} from "@/app/_lib/auth-cookies";
import { fetchBackend } from "@/app/_lib/backend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.AUTH_LOGIN, {
      method: "POST",
      body,
    });
    const data = (await upstream.json()) as {
      success?: boolean;
      accessToken?: string;
      nextStep?: string;
      [key: string]: unknown;
    };

    const response = NextResponse.json(data, { status: upstream.status });
    if (upstream.ok && data.accessToken) {
      response.cookies.set(ACCESS_TOKEN_COOKIE, data.accessToken, {
        ...AUTH_COOKIE_OPTIONS,
        maxAge: 60 * 15,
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
