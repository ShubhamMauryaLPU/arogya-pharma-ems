import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/cookies";
import { fetchBackend } from "@/lib/api/backend";
import { canAccessArea, normalizeEmployeeRole } from "@/lib/auth/rbac";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { USER_TYPE, type AuthUser, type CurrentUserResponse, type EmployeeRole, type RoleArea } from "@/features/auth/types";

export interface VerifiedSession {
  user: AuthUser;
  role: EmployeeRole;
  accessToken: string;
}

/**
 * Server Data Access Layer (DAL): verifies the bearer cookie against newBackend
 * `/api/v1/auth/me` so revoked sessions or role updates take effect immediately.
 * Must be called inside a <Suspense> boundary when cacheComponents is enabled.
 */
export const getVerifiedSession = cache(async (): Promise<VerifiedSession | null> => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) return null;

  try {
    const res = await fetchBackend(BACKEND_ENDPOINTS.AUTH_ME, {
      method: "GET",
      accessToken,
    });
    if (!res.ok) return null;

    const data = (await res.json()) as Partial<CurrentUserResponse>;
    const user = data.user;
    if (!user || user.userType !== USER_TYPE.EMPLOYEE) {
      return null;
    }

    const role = normalizeEmployeeRole(user.role?.name);
    if (!role) return null;

    return { user, role, accessToken };
  } catch {
    return null;
  }
});

export async function requireAuth(): Promise<VerifiedSession> {
  const session = await getVerifiedSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireRoleArea(area: RoleArea): Promise<VerifiedSession> {
  const session = await requireAuth();
  if (!canAccessArea(session.role, area)) {
    redirect("/unauthorized");
  }
  return session;
}
