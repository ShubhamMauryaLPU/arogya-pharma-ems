import { authorizeApi } from "@/lib/auth/api-guard";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";
import { filterPrivateMenuTree } from "@/features/menus/private-navigation";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("common");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }
  const { accessToken, role } = auth.session;

  const position = request.nextUrl.searchParams.get("position");
  if (position !== null && position !== "sidebar" && position !== "topbar") {
    return NextResponse.json({ success: false, error: "Invalid menu position" }, { status: 400, headers });
  }
  const query = new URLSearchParams({ format: "tree" });
  if (position) query.set("position", position);
  try {
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.MENUS}?${query}`,
      { method: "GET", accessToken, signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]) },
    );
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json(data, { status: upstream.status, headers });
    if (data?.success !== true || !Array.isArray(data.data)) throw new Error("Invalid menu response");
    return NextResponse.json({ success: true, data: filterPrivateMenuTree(data.data, role, position ?? undefined) }, { headers });
  } catch {
    return NextResponse.json({ success: false, error: "Menu service unavailable" }, { status: 502, headers });
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("superadmin");
  if (auth.response) return auth.response;
  const { accessToken } = auth.session;

  try {
    const body = await request.text();
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.MENUS_CREATE, {
      method: "POST",
      accessToken,
      body,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ success: false, error: "Menu service unavailable" }, { status: 502 });
  }
}
