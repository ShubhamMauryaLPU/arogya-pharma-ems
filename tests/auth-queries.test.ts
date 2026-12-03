import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryObserver } from "@tanstack/react-query";
import { makeQueryClient } from "@/lib/query/client";
import { ApiError } from "@/lib/api/client";
import { authService } from "@/features/auth/services/auth.service";
import { authKeys, currentUserOptions, loginOptions, logoutOptions, verifyOtpOptions } from "@/features/auth/queries/auth-options";
import { menuKeys, PRIVATE_MENU_STALE_TIME, privateMenuOptions } from "@/features/menus/queries/private-menu-options";
import { MENU_CACHE_STORAGE_KEY } from "@/features/menus/queries/menu-cache-persistence";
import { menuService } from "@/features/menus/services/menu.service";
import type { AuthUser } from "@/features/auth/types";
import type { MenuTreeNode } from "@/features/menus/types";

const user: AuthUser = {
  id: "employee-1",
  name: "Test Employee",
  email: "employee@example.com",
  phone: null,
  role: { name: "AD", label: "Admin" },
  userType: "employee",
  status: "active",
  isEmailVerified: true,
  isPhoneVerified: false,
  requiresProfileCompletion: false,
};

const sidebarMenu: MenuTreeNode = {
  _id: "admin-dashboard",
  label: "Dashboard",
  url: "/admin/dashboard",
  position: "sidebar",
  visibility: "private",
  userType: "employee",
  parent: null,
  level: 0,
  sequence: 1,
  children: [],
};

const topbarMenu: MenuTreeNode = {
  _id: "profile",
  label: "Profile",
  url: "/profile",
  position: "topbar",
  visibility: "private",
  userType: "employee",
  parent: null,
  level: 0,
  sequence: 1,
  children: [],
};

let client = makeQueryClient();

beforeEach(() => {
  client = makeQueryClient();
  vi.spyOn(menuService, "getPrivateMenus").mockImplementation(async (position) => ({
    success: true,
    data: position === "topbar" ? [topbarMenu] : [sidebarMenu],
  }));
});
afterEach(() => {
  client.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("current user query", () => {
  it.each([401, 403])("treats HTTP %s as an unauthenticated session", async (status) => {
    vi.spyOn(authService, "me").mockRejectedValue(new ApiError("Session rejected", status));
    await expect(client.fetchQuery(currentUserOptions())).resolves.toBeNull();
  });

  it("preserves network failures as errors", async () => {
    vi.spyOn(authService, "me").mockRejectedValue(new ApiError("Unavailable", 502));
    await expect(client.fetchQuery(currentUserOptions())).rejects.toMatchObject({ status: 502 });
  });

  it("rejects customer accounts", async () => {
    vi.spyOn(authService, "me").mockResolvedValue({ success: true, user: { ...user, userType: "customer" } });
    await expect(client.fetchQuery(currentUserOptions())).resolves.toBeNull();
  });

  it("keeps server-verified initialUser fresh without redundant automatic refetches", async () => {
    const me = vi.spyOn(authService, "me");
    const options = currentUserOptions(user);
    expect(options.refetchOnMount).toBe(false);
    expect(options.refetchOnWindowFocus).toBe(false);
    expect(options.refetchOnReconnect).toBe(false);
    expect(options.refetchInterval).toBe(false);
    expect(options.staleTime).toBeGreaterThan(0);

    const observer = new QueryObserver(client, options);
    const unsubscribe = observer.subscribe(() => {});
    expect(observer.getCurrentResult().data).toEqual(user);
    await Promise.resolve();
    expect(me).not.toHaveBeenCalled();
    unsubscribe();
  });
});

describe("authentication mutations", () => {
  it("uses the user returned by employee login without an extra /api/auth/me call", async () => {
    const me = vi.spyOn(authService, "me");
    vi.spyOn(authService, "login").mockResolvedValue({ success: true, message: "Signed in", user });

    await client.getMutationCache().build(client, loginOptions(client)).execute({
      identifier: user.email,
      password: "password",
    });

    expect(me).not.toHaveBeenCalled();
    expect(client.getQueryData(authKeys.session)).toEqual(user);
    expect(client.getQueryData(menuKeys.private(user.id, "admin", "sidebar"))).toEqual([sidebarMenu]);
    expect(client.getQueryData(menuKeys.private(user.id, "admin", "topbar"))).toEqual([topbarMenu]);
    expect(privateMenuOptions(user.id, "admin", "sidebar").staleTime).toBe(PRIVATE_MENU_STALE_TIME);
    const sidebarQuery = client.getQueryCache().find({ queryKey: menuKeys.private(user.id, "admin", "sidebar") });
    expect(sidebarQuery?.isStaleByTime(PRIVATE_MENU_STALE_TIME)).toBe(false);
    await client.fetchQuery(privateMenuOptions(user.id, "admin", "sidebar"));
    expect(menuService.getPrivateMenus).toHaveBeenCalledTimes(2);
  });

  it("still completes login if prefetching menus fails transiently", async () => {
    vi.mocked(menuService.getPrivateMenus).mockRejectedValue(new ApiError("Menu unavailable", 502));
    vi.spyOn(authService, "login").mockResolvedValue({ success: true, message: "Signed in", user });

    await expect(
      client.getMutationCache().build(client, loginOptions(client)).execute({
        identifier: user.email,
        password: "password",
      }),
    ).resolves.toMatchObject({ success: true, user });

    expect(client.getQueryData(authKeys.session)).toEqual(user);
    expect(client.getQueryData(menuKeys.private(user.id, "admin", "sidebar"))).toBeUndefined();
  });

  it("rejects customer user payloads returned directly from login", async () => {
    vi.spyOn(authService, "login").mockResolvedValue({
      success: true,
      message: "Signed in",
      user: { ...user, userType: "customer" },
    });

    await expect(
      client.getMutationCache().build(client, loginOptions(client)).execute({
        identifier: user.email,
        password: "password",
      }),
    ).rejects.toThrow("employee portal access");
    expect(client.getQueryData(authKeys.session)).toBeNull();
  });

  it("replaces the session, drops old employee data, and keeps observers attached", async () => {
    const oldUser = { ...user, id: "previous-user" };
    client.setQueryData(authKeys.session, oldUser);
    client.setQueryData(["employees", oldUser.id], ["private old data"]);
    const observer = new QueryObserver(client, { ...currentUserOptions(), enabled: false });
    const unsubscribe = observer.subscribe(() => {});
    vi.spyOn(authService, "login").mockResolvedValue({ success: true, message: "Signed in" });
    vi.spyOn(authService, "me").mockResolvedValue({ success: true, user });

    const mutation = client.getMutationCache().build(client, loginOptions(client));
    await mutation.execute({ identifier: user.email, password: "password" });

    expect(client.getQueryData(["employees", oldUser.id])).toBeUndefined();
    expect(client.getQueryData(authKeys.session)).toEqual(user);
    expect(observer.getCurrentResult().data).toEqual(user);
    unsubscribe();
  });

  it("waits for OTP before resolving the user", async () => {
    vi.spyOn(authService, "login").mockResolvedValue({ success: true, message: "OTP sent", nextStep: "otp", challengeId: "challenge-1" });
    const me = vi.spyOn(authService, "me");
    const result = await client.getMutationCache().build(client, loginOptions(client)).execute({ identifier: user.email, password: "password" });
    expect(result.nextStep).toBe("otp");
    expect(me).not.toHaveBeenCalled();
    expect(menuService.getPrivateMenus).not.toHaveBeenCalled();
    expect(client.getQueryData(authKeys.session)).toBeUndefined();
  });

  it("fails an OTP response with no challenge", async () => {
    vi.spyOn(authService, "login").mockResolvedValue({ success: true, message: "OTP sent", nextStep: "otp" });
    await expect(client.getMutationCache().build(client, loginOptions(client)).execute({ identifier: user.email, password: "password" })).rejects.toThrow("Missing login challenge");
  });

  it("loads the verified user and prefetches menus after OTP succeeds", async () => {
    vi.spyOn(authService, "verifyOtp").mockResolvedValue({ success: true, message: "Verified" });
    vi.spyOn(authService, "me").mockResolvedValue({ success: true, user });
    await client.getMutationCache().build(client, verifyOtpOptions(client)).execute({ challengeId: "challenge-1", code: "123456" });
    expect(client.getQueryData(authKeys.session)).toEqual(user);
    expect(client.getQueryData(menuKeys.private(user.id, "admin", "sidebar"))).toEqual([sidebarMenu]);
    expect(client.getQueryData(menuKeys.private(user.id, "admin", "topbar"))).toEqual([topbarMenu]);
  });

  it("clears cached data and persisted menus after successful logout", async () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      sessionStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    });
    vi.spyOn(authService, "login").mockResolvedValue({ success: true, message: "Signed in", user });
    await client.getMutationCache().build(client, loginOptions(client)).execute({
      identifier: user.email,
      password: "password",
    });
    expect(store.has(MENU_CACHE_STORAGE_KEY)).toBe(true);

    client.setQueryData(["employees"], ["private data"]);
    vi.spyOn(authService, "logout").mockResolvedValue({ success: true, message: "Signed out" });
    await client.getMutationCache().build(client, logoutOptions(client)).execute(undefined);
    expect(client.getQueryCache().getAll()).toHaveLength(0);
    expect(store.has(MENU_CACHE_STORAGE_KEY)).toBe(false);
  });

  it("reports failed logout without pretending the server session ended", async () => {
    client.setQueryData(authKeys.session, user);
    vi.spyOn(authService, "logout").mockRejectedValue(new ApiError("Offline", 502));
    await expect(client.getMutationCache().build(client, logoutOptions(client)).execute(undefined)).rejects.toThrow("Offline");
    expect(client.getQueryData(authKeys.session)).toEqual(user);
  });
});
