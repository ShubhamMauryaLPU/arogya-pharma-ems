import { mutationOptions, queryOptions, type QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { getWorkspaceBasePath, normalizeEmployeeRole } from "@/lib/auth/rbac";
import { authService } from "@/features/auth/services/auth.service";
import { USER_TYPE, type AuthUser } from "@/features/auth/types";
import { prefetchPrivateMenus } from "@/features/menus/queries/private-menu-options";
import {
  clearPersistedPrivateMenus,
  persistPrivateMenuCache,
} from "@/features/menus/queries/menu-cache-persistence";

export const authKeys = {
  all: ["auth"] as const,
  session: ["auth", "session"] as const,
};

async function fetchUser(signal?: AbortSignal): Promise<AuthUser | null> {
  try {
    const { user } = await authService.me(signal);
    if (!user || user.userType !== USER_TYPE.EMPLOYEE || !normalizeEmployeeRole(user.role?.name) || getWorkspaceBasePath(user.role) === null) {
      return null;
    }
    return user;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
}

export function currentUserOptions(initialUser?: AuthUser) {
  return queryOptions({
    queryKey: authKeys.session,
    queryFn: ({ signal }) => fetchUser(signal),
    initialData: initialUser,
    staleTime: initialUser ? 5 * 60_000 : 0,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
  });
}

function isValidEmployeeUser(user: AuthUser | null | undefined): user is AuthUser {
  return Boolean(
    user &&
      user.userType === USER_TYPE.EMPLOYEE &&
      normalizeEmployeeRole(user.role?.name) && getWorkspaceBasePath(user.role) !== null,
  );
}

async function completeSignIn(client: QueryClient, candidateUser?: AuthUser): Promise<AuthUser> {
  await client.cancelQueries();
  // Remove data belonging to the previous identity while keeping the active
  // session observer attached to its query.
  client.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.all[0] });
  clearPersistedPrivateMenus();

  let signedInUser: AuthUser;
  if (candidateUser) {
    if (!isValidEmployeeUser(candidateUser)) {
      client.setQueryData(authKeys.session, null);
      throw new Error("This account does not have employee portal access.");
    }
    client.setQueryData(authKeys.session, candidateUser);
    signedInUser = candidateUser;
  } else {
    client.setQueryData(authKeys.session, null);
    const user = await client.fetchQuery({ ...currentUserOptions(), staleTime: 0 });
    if (!user) throw new Error("This account does not have employee portal access.");
    signedInUser = user;
  }

  await prefetchPrivateMenus(client, signedInUser);
  persistPrivateMenuCache(client);
  return signedInUser;
}

export function loginOptions(client: QueryClient) {
  return mutationOptions({
    mutationFn: async ({ identifier, password }: { identifier: string; password: string }) => {
      const result = await authService.login(identifier, password);
      if (result.nextStep === "otp") {
        if (!result.challengeId) throw new Error("Missing login challenge. Please start sign in again.");
        return result;
      }
      const user = await completeSignIn(client, result.user);
      return { ...result, user };
    },
  });
}

export function verifyOtpOptions(client: QueryClient) {
  return mutationOptions({
    mutationFn: async ({ challengeId, code }: { challengeId: string; code: string }) => {
      await authService.verifyOtp(challengeId, code);
      return completeSignIn(client);
    },
  });
}

export function logoutOptions(client: QueryClient) {
  return mutationOptions({
    mutationFn: async () => {
      await authService.logout();
      await client.cancelQueries();
      client.clear();
      clearPersistedPrivateMenus();
    },
  });
}
