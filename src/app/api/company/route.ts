import { authorizeApi } from "@/lib/auth/api-guard";
import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { fetchBackend } from "@/lib/api/backend";

const headers = { "Cache-Control": "no-store" };

async function proxyCompany(method: "GET" | "PUT", body?: string) {
  const auth = await authorizeApi("admin");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }
  const { accessToken } = auth.session;

  try {
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.COMPANY, {
      method,
      accessToken,
      ...(body !== undefined ? { body } : {}),
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status, headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Company service unavailable" },
      { status: 502, headers },
    );
  }
}

export async function GET() {
  return proxyCompany("GET");
}

export async function PUT(request: NextRequest) {
  const body = await request.text();
  return proxyCompany("PUT", body);
}
