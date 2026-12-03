import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("common");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  try {
    const body = await request.text();
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.ATTENDANCE_PUNCH, {
      method: "POST",
      accessToken: auth.session.accessToken,
      body,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Attendance service unavailable" },
      { status: 502, headers },
    );
  }
}
