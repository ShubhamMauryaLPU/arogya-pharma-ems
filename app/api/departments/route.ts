import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: "Department routes await mount in newBackend/src/app.ts",
    },
    { status: 501 },
  );
}
