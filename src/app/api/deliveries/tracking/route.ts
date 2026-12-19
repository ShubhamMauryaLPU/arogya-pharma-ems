import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const auth = await authorizeApi("employee");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  try {
    const search = new URL(request.url).search;
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.DELIVERY_TRACKING}${search}`,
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
