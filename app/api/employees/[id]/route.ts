import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/app/_constants/navigation";
import { ACCESS_TOKEN_COOKIE } from "@/app/_lib/auth-cookies";
import { fetchBackend } from "@/app/_lib/backend";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const upstream = await fetchBackend(`${BACKEND_ENDPOINTS.EMPLOYEES}/${id}`, {
      method: "GET",
      accessToken,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ success: false, error: "Employee service unavailable" }, { status: 502 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const accessToken = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await request.text();
    const upstream = await fetchBackend(`${BACKEND_ENDPOINTS.EMPLOYEES}/${id}`, {
      method: "PUT",
      accessToken,
      body,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ success: false, error: "Employee service unavailable" }, { status: 502 });
  }
}
