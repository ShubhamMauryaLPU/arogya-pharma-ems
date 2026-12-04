import type { NextRequest } from "next/server";
import { forwardInventory } from "@/features/inventory/server";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forwardInventory(request, "GET", { id, action: "movements" });
}
