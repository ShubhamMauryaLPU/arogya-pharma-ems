import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_ENDPOINTS } from "@/app/_constants/navigation";
import { fetchBackend } from "@/app/_lib/backend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const upstream = await fetchBackend(BACKEND_ENDPOINTS.AUTH_CONTINUE, {
      method: "POST",
      body,
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { success: false, error: "Authentication service unavailable" },
      { status: 502 },
    );
  }
}
