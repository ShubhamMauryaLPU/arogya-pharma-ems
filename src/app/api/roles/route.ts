import { authorizeApi } from "@/lib/auth/api-guard";
import { NextResponse, type NextRequest } from "next/server";
import { fetchBackend } from "@/lib/api/backend";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";

export async function GET() {
  const auth = await authorizeApi("admin");
  if (auth.response) return auth.response;
  try {
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.ROLES, { method: "GET", accessToken: auth.session.accessToken });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });
    if (!Array.isArray(data)) throw new Error("Invalid role response");
    return NextResponse.json({ success: true, roles: data }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ success: false, error: "Role service unavailable" }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (auth.response) return auth.response;
  try {
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.ROLES, {
      method: "POST", accessToken: auth.session.accessToken, body: await request.text(),
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });
    return NextResponse.json({ success: true, role: data }, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ success: false, error: "Role service unavailable" }, { status: 502 });
  }
}
