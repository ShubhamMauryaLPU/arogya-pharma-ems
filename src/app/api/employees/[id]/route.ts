import { authorizeApi } from "@/lib/auth/api-guard";
import { canAccessArea } from "@/lib/auth/rbac";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeApi("common");
  if (auth.response) return auth.response;
  const { accessToken } = auth.session;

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
  const auth = await authorizeApi("common");
  if (auth.response) return auth.response;
  const { accessToken, role, user } = auth.session;

  const { id } = await params;
  if (!canAccessArea(role, "admin") && user.id !== id) {
    return NextResponse.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
  }

  try {
    const body = await request.text();
    const upstream = await fetchBackend(`${BACKEND_ENDPOINTS.EMPLOYEES}/${encodeURIComponent(id)}`, {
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
