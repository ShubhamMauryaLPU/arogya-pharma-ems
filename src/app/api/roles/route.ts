import { authorizeApi } from "@/lib/auth/api-guard";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await authorizeApi("superadmin");
  if (auth.response) return auth.response;
  return NextResponse.json(
    {
      success: false,
      error: "Role routes exist in newBackend/src/module/role and await app.ts mount",
    },
    { status: 501 },
  );
}
