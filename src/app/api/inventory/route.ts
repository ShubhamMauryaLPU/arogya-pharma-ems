import type { NextRequest } from "next/server";
import { forwardInventory } from "@/features/inventory/server";

export function GET(request: NextRequest) {
  return forwardInventory(request, "GET");
}

export function POST(request: NextRequest) {
  return forwardInventory(request, "POST");
}
