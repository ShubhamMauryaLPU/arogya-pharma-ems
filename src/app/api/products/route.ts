import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("common");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  const query = new URLSearchParams();
  const page = request.nextUrl.searchParams.get("page");
  const limit = request.nextUrl.searchParams.get("limit");
  const q = request.nextUrl.searchParams.get("q");
  if (page) query.set("page", page);
  if (limit) query.set("limit", limit);
  if (q) query.set("q", q);

  const path = query.size
    ? `${BACKEND_ENDPOINTS.PRODUCTS}?${query}`
    : BACKEND_ENDPOINTS.PRODUCTS;

  try {
    const upstream = await fetchBackend(path, {
      method: "GET",
      accessToken: auth.session.accessToken,
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)]),
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Product service unavailable" },
      { status: 502, headers },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  try {
    const body = await request.text();
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.PRODUCTS, {
      method: "POST",
      accessToken: auth.session.accessToken,
      body,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Product service unavailable" },
      { status: 502, headers },
    );
  }
}
