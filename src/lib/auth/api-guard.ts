import "server-only";

import { NextResponse } from "next/server";
import { getVerifiedSession } from "@/lib/auth/dal";
import { canAccessArea } from "@/lib/auth/rbac";
import type { RoleArea } from "@/features/auth/types";
import { SessionRefreshRequiredError, SessionUnavailableError } from "@/lib/auth/session-errors";

/** Route handlers return JSON errors rather than page redirects. */
export async function authorizeApi(area: RoleArea) {
  let session;
  try {
    session = await getVerifiedSession();
  } catch (error) {
    if (error instanceof SessionRefreshRequiredError) {
      return { response: NextResponse.json({ success: false, error: "Session renewal required" }, {
        status: 401, headers: { "Cache-Control": "no-store" },
      }) } as const;
    }
    if (error instanceof SessionUnavailableError) {
      return { response: NextResponse.json({ success: false, error: error.message }, {
        status: 503, headers: { "Retry-After": "3", "Cache-Control": "no-store" },
      }) } as const;
    }
    throw error;
  }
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
