import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  const position = request.nextUrl.searchParams.get("position");
  if (position !== null && position !== "sidebar" && position !== "topbar") {
    return NextResponse.json(
      { success: false, error: "Invalid menu position" },
      { status: 400, headers },
    );
  }

  const query = new URLSearchParams({ format: "tree" });
  if (position) query.set("position", position);

  try {
    const upstream = await fetchBackend(`${BACKEND_ENDPOINTS.MENUS_PRIVATE}?${query}`, {
      method: "GET",
      accessToken: auth.session.accessToken,
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]),
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Menu service unavailable" },
      { status: 502, headers },
    );
  }
}
