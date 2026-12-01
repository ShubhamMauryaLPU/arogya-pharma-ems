import { createAuthResponse } from "@/lib/auth/response";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";

import { fetchBackend } from "@/lib/api/backend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.EMPLOYEE_AUTH_LOGIN, {
      method: "POST",
      body,
    });
    const data = (await upstream.json()) as {
      success?: boolean;
      accessToken?: string;
      nextStep?: string;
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
