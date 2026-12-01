import { authorizeApi } from "@/lib/auth/api-guard";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await authorizeApi("superadmin");
  if (auth.response) return auth.response;
  return NextResponse.json(
    {
      success: false,
      error: "Company routes await mount in newBackend/src/app.ts",
    },
    { status: 501 },
  );
}
