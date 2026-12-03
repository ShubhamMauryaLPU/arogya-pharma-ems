import { authorizeApi } from "@/lib/auth/api-guard";
import { NextResponse, type NextRequest } from "next/server";
import { fetchBackend } from "@/lib/api/backend";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";

export async function GET(request?: NextRequest) {
  const scope = request?.nextUrl.searchParams.get("scope");
  const auth = await authorizeApi(scope === "employees" ? "common" : "admin");
  if (auth.response) return auth.response;
  const endpoint =
    scope === "employees" ? BACKEND_ENDPOINTS.ROLES_EMPLOYEES : BACKEND_ENDPOINTS.ROLES;

  try {
    const upstream = await fetchBackend(endpoint, { method: "GET", accessToken: auth.session.accessToken });
    const payload = await upstream.json();
    if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });
    const roles = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : null;
    if (!roles) throw new Error("Invalid role response");
    return NextResponse.json({ success: true, roles }, { headers: { "Cache-Control": "no-store" } });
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
    const payload = await upstream.json();
    if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });
    const role =
      payload && typeof payload === "object" && "data" in payload ? payload.data : payload;
    return NextResponse.json({ success: true, role }, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ success: false, error: "Role service unavailable" }, { status: 502 });
  }
}
