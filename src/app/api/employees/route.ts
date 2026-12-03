import { authorizeApi } from "@/lib/auth/api-guard";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

export async function GET() {
  const auth = await authorizeApi("common");
  if (auth.response) return auth.response;
  const { accessToken } = auth.session;

  try {
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.EMPLOYEES, {
      method: "GET",
      accessToken,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ success: false, error: "Employee service unavailable" }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("common");
  if (auth.response) return auth.response;
  const { accessToken } = auth.session;

  try {
    const body = await request.text();
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.EMPLOYEES, {
      method: "POST",
      accessToken,
      body,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ success: false, error: "Employee service unavailable" }, { status: 502 });
  }
}
