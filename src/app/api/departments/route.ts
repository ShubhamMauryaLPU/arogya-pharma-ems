import { NextResponse, type NextRequest } from "next/server";
import { fetchBackend } from "@/lib/api/backend";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { authorizeApi } from "@/lib/auth/api-guard";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await authorizeApi("common");
  if (auth.response) return auth.response;

  try {
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.DEPARTMENTS, {
      method: "GET",
      accessToken: auth.session.accessToken,
    });
    const payload = await upstream.json();
    if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status, headers });

    const departments = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : null;
    if (!departments) throw new Error("Invalid department response");

    return NextResponse.json({ success: true, departments }, { headers });
  } catch {
    return NextResponse.json(
      { success: false, error: "Department service unavailable" },
      { status: 502, headers },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (auth.response) return auth.response;

  try {
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.DEPARTMENTS, {
      method: "POST",
      accessToken: auth.session.accessToken,
      body: await request.text(),
    });
    const payload = await upstream.json();
    if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status, headers });

    const department =
      payload && typeof payload === "object" && "data" in payload ? payload.data : payload;
    return NextResponse.json(
      { success: true, department },
      { status: upstream.status, headers },
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Department service unavailable" },
      { status: 502, headers },
    );
  }
}
