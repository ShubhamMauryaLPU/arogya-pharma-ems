import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };
type Context = { params: Promise<{ order: string }> };

export async function GET(_request: Request, context: Context) {
  const auth = await authorizeApi("employee");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  try {
    const { order } = await context.params;
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.DELIVERY}/${encodeURIComponent(order)}/tracking`,
      {
        method: "GET",
        accessToken: auth.session.accessToken,
      },
    );
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Delivery tracking service unavailable" },
      { status: 502, headers },
    );
  }
}
