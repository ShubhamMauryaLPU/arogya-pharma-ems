import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/app/_constants/navigation";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/app/_lib/auth-cookies";
import { fetchBackend } from "@/app/_lib/backend";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
  const rawBody = await request.text().catch(() => "");
  const body = rawBody || (refreshToken ? JSON.stringify({ refreshToken }) : "");

  if (body) {
    await fetchBackend(BACKEND_ENDPOINTS.AUTH_LOGOUT, {
      method: "POST",
      body,
    }).catch(() => null);
  }

  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully",
  });
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
  return response;
}
