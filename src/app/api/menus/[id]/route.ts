import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeApi("admin");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  const { id } = await params;
  try {
    const body = await request.text();
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.MENUS}/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        accessToken: auth.session.accessToken,
        body,
      },
    );
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Menu service unavailable" },
      { status: 502, headers },
    );
  }
}
