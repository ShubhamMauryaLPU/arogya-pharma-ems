import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: "Role routes exist in newBackend/src/module/role and await app.ts mount",
    },
    { status: 501 },
  );
}
