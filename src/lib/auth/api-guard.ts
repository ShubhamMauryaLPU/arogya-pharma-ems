import "server-only";

import { NextResponse } from "next/server";
import { getVerifiedSession } from "@/lib/auth/dal";
import { canAccessArea } from "@/lib/auth/rbac";
import type { RoleArea } from "@/features/auth/types";

/** Route handlers return JSON errors rather than page redirects. */
export async function authorizeApi(area: RoleArea) {
  const session = await getVerifiedSession();
  if (!session) {
    return { response: NextResponse.json(
      { success: false, error: "Authentication required" }, { status: 401 },
    ) } as const;
  }
  if (!canAccessArea(session.role, area)) {
    return { response: NextResponse.json(
      { success: false, error: "You do not have permission to access this resource" }, { status: 403 },
    ) } as const;
  }
  return { session } as const;
}
