import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

async function proxyCustomerById(
  method: "GET" | "PUT",
  id: string,
  body?: string,
) {
  const auth = await authorizeApi("common");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  try {
    const upstream = await fetchBackend(
      `${BACKEND_ENDPOINTS.USERS}/${encodeURIComponent(id)}`,
      {
        method,
        accessToken: auth.session.accessToken,
        ...(body !== undefined ? { body } : {}),
      },
    );
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Customer service unavailable" },
      { status: 502, headers },
    );
  }
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return proxyCustomerById("GET", id);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.text();
  return proxyCustomerById("PUT", id, body);
}
