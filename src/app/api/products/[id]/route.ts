import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeApi("common");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  const { id } = await context.params;
  try {
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`,
      {
        method: "GET",
        accessToken: auth.session.accessToken,
      },
    );
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Product service unavailable" },
      { status: 502, headers },
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeApi("admin");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  const { id } = await context.params;
  try {
    const body = await request.text();
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        accessToken: auth.session.accessToken,
        body,
      },
    );
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Product service unavailable" },
      { status: 502, headers },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeApi("admin");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  const { id } = await context.params;
  try {
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        accessToken: auth.session.accessToken,
      },
    );
    if (upstream.status === 204) {
      return new NextResponse(null, { status: 204, headers });
    }
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Product service unavailable" },
      { status: 502, headers },
    );
  }
}
