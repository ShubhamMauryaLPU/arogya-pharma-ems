import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { makeQueryClient } from "@/lib/query/client";
import { filterPrivateMenuTree, menuContainsPath } from "@/features/menus/private-navigation";
import {
  menuKeys,
  PRIVATE_MENU_GC_TIME,
  PRIVATE_MENU_STALE_TIME,
  prefetchPrivateMenus,
  privateMenuOptions,
} from "@/features/menus/queries/private-menu-options";
import {
  clearPersistedPrivateMenus,
  hydratePrivateMenuCache,
  MENU_CACHE_STORAGE_KEY,
  subscribePrivateMenuCache,
} from "@/features/menus/queries/menu-cache-persistence";
import { menuService } from "@/features/menus/services/menu.service";
import type { AuthUser } from "@/features/auth/types";
import type { MenuTreeNode } from "@/features/menus/types";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/dal", () => ({ getVerifiedSession: vi.fn() }));
vi.mock("@/lib/api/backend", () => ({ fetchBackend: vi.fn() }));

import { getVerifiedSession } from "@/lib/auth/dal";
import { fetchBackend } from "@/lib/api/backend";
import { GET } from "@/app/api/menus/route";

function menu(id: string, overrides: Partial<MenuTreeNode> = {}): MenuTreeNode {
  return {
    _id: id, label: id, position: "sidebar", visibility: "private", userType: "employee",
    parent: null, level: 0, sequence: 0, children: [], ...overrides,
  };
}

const mixedMenus = [
  menu("pharmacist", { url: "/pharmacist/dashboard", sequence: 1 }),
  menu("doctor", { url: "/doctor/dashboard", sequence: 1 }),
  menu("admin-dashboard", { url: "/admin/dashboard", sequence: 1 }),
  menu("staff", { url: "/staff/dashboard", sequence: 1 }),
  menu("delivery", { children: [menu("my-deliveries", { url: "/delivery/deliveries", level: 1 })] }),
  menu("catalogue", { sequence: 2, children: [
    menu("inventory", { url: "/admin/inventory", level: 1, sequence: 2 }),
    menu("products", { url: "/admin/products", level: 1, sequence: 1 }),
  ] }),
];

beforeEach(() => vi.restoreAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("private menu tree", () => {
  it.each(["admin", "super_admin", "AD", "SA"])("uses the shared admin tree for %s", role => {
    const original = structuredClone(mixedMenus);
    const result = filterPrivateMenuTree(mixedMenus, role, "sidebar");
    expect(result.map(item => item._id)).toEqual(["admin-dashboard", "catalogue"]);
    expect(result[1].children.map(item => item._id)).toEqual(["products", "inventory"]);
    expect(mixedMenus).toEqual(original);
  });

  it.each([
    ["pharmacist", "pharmacist"], ["doctor", "doctor"], ["staff", "staff"], ["delivery_partner", "delivery"],
  ])("does not expose other employee workspaces to %s", (role, id) => {
    expect(filterPrivateMenuTree(mixedMenus, role).map(item => item._id)).toEqual([id]);
  });

  it("rejects public/customer menus, other positions, empty groups, and unsafe destinations", () => {
    const input = [
      menu("public", { visibility: "public", url: "/admin/products" }),
      menu("customer", { userType: "customer", url: "/admin/products" }),
      menu("topbar", { position: "topbar", url: "/admin/products" }),
      menu("empty"),
      ...["javascript:alert(1)", "//example.com/admin", "/administrator/products", "/admin/../doctor/dashboard", "/admin\\products", "/admin/\nproducts"].map(url => menu(url, { url })),
    ];
    expect(filterPrivateMenuTree(input, "admin", "sidebar")).toEqual([]);
  });

  it("prunes mixed children and retains allowed grouping menus without URLs", () => {
    const [group] = filterPrivateMenuTree([menu("group", { children: [
      menu("admin", { url: "/admin/orders" }), menu("doctor", { url: "/doctor/patients" }),
    ] })], "admin");
    expect(group.url).toBeUndefined();
    expect(group.children.map(child => child._id)).toEqual(["admin"]);
    expect(menuContainsPath(group, "/admin/orders/order-1")).toBe(true);
    expect(menuContainsPath(group, "/admin/orders-other")).toBe(false);
  });

  it("keeps command-only topbar items (theme, sign out) and their actions", () => {
    const input = [
      menu("profile", { position: "topbar", url: "/profile", sequence: 1 }),
      menu("appearance", { position: "topbar", action: "openAppearance", sequence: 3, children: [
        menu("light", { position: "topbar", action: "setLightTheme", level: 1, sequence: 2 }),
        menu("dark", { position: "topbar", action: "setDarkTheme", level: 1, sequence: 1 }),
      ] }),
      menu("signout", { position: "topbar", action: " logout ", sequence: 4 }),
    ];
    const result = filterPrivateMenuTree(input, "super_admin", "topbar");
    expect(result.map(item => item._id)).toEqual(["profile", "appearance", "signout"]);
    expect(result[1].action).toBe("openAppearance");
    expect(result[1].children.map(item => [item._id, item.action])).toEqual([["dark", "setDarkTheme"], ["light", "setLightTheme"]]);
    expect(result[2].action).toBe("logout");
  });

  it("ignores actions on sidebar items", () => {
    expect(filterPrivateMenuTree([menu("sidebar-action", { action: "logout" })], "admin", "sidebar")).toEqual([]);
  });

  it("handles unknown roles and malformed responses without granting access", () => {
    expect(filterPrivateMenuTree(mixedMenus, "customer")).toEqual([]);
    expect(filterPrivateMenuTree(mixedMenus, null)).toEqual([]);
    expect(filterPrivateMenuTree({ data: mixedMenus }, "admin")).toEqual([]);
    expect(filterPrivateMenuTree([null, {}, 7, menu("bad", { label: " " })], "admin")).toEqual([]);
  });
});

describe("authenticated menu endpoint", () => {
  beforeEach(() => vi.mocked(fetchBackend).mockReset());

  function request(query = "?position=sidebar") {
    return new NextRequest(`http://localhost/api/menus${query}`);
  }

  function session(role: "admin" | "super_admin" = "admin") {
    vi.mocked(getVerifiedSession).mockResolvedValue({
      role, accessToken: "verified-token", user: { id: "employee-1" },
    } as Awaited<ReturnType<typeof getVerifiedSession>>);
  }

  it("requires a verified employee session before requesting private data", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue(null);
    const response = await GET(request());
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetchBackend).not.toHaveBeenCalled();
  });

  it.each(["admin", "super_admin"] as const)("fetches GET /api/v1/menu with the server token for %s", async role => {
    session(role);
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true, data: mixedMenus }));
    const response = await GET(request());
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/menu?format=tree&position=sidebar", {
      method: "GET", accessToken: "verified-token", signal: expect.any(AbortSignal),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect((await response.json()).data.map((item: MenuTreeNode) => item._id)).toEqual(["admin-dashboard", "catalogue"]);
  });

  it("validates position before calling the backend", async () => {
    session();
    expect((await GET(request("?position=invalid"))).status).toBe(400);
    expect(fetchBackend).not.toHaveBeenCalled();
  });

  it("preserves backend access rejection", async () => {
    session();
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ error: "Forbidden" }, { status: 403 }));
    expect((await GET(request())).status).toBe(403);
  });

  it("reports unavailable and malformed backend responses", async () => {
    session();
    vi.mocked(fetchBackend).mockRejectedValueOnce(new Error("Unavailable"));
    expect((await GET(request())).status).toBe(502);
    vi.mocked(fetchBackend).mockResolvedValueOnce(Response.json({ success: true, data: {} }));
    expect((await GET(request())).status).toBe(502);
  });
});

describe("private menu query cache", () => {
  function createMemoryStorage() {
    const map = new Map<string, string>();
    return {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => {
        map.set(key, value);
      },
      removeItem: (key: string) => {
        map.delete(key);
      },
      clear: () => {
        map.clear();
      },
    };
  }

  it("scopes menu caches by identity, role, and position and passes cancellation", async () => {
    const service = vi.spyOn(menuService, "getPrivateMenus").mockResolvedValue({ success: true, data: mixedMenus });
    const client = makeQueryClient();
    try {
      const admin = await client.fetchQuery(privateMenuOptions("admin-1", "admin"));
      const doctor = await client.fetchQuery(privateMenuOptions("doctor-1", "doctor"));
      expect(admin.map(item => item._id)).toEqual(["admin-dashboard", "catalogue"]);
      expect(doctor.map(item => item._id)).toEqual(["doctor"]);
      expect(service).toHaveBeenCalledWith("sidebar", expect.any(AbortSignal));
      expect(menuKeys.private("admin-1", "admin")).not.toEqual(menuKeys.private("admin-2", "admin"));
      expect(menuKeys.private("admin-1", "admin")).not.toEqual(menuKeys.private("admin-1", "super_admin"));
      expect(menuKeys.private("admin-1", "admin", "topbar")).not.toEqual(menuKeys.private("admin-1", "admin"));
      expect(privateMenuOptions().enabled).toBe(false);
    } finally { client.clear(); }
  });

  it("configures a high stale time and avoids duplicate fetches while fresh", async () => {
    const options = privateMenuOptions("admin-1", "admin");
    expect(options.staleTime).toBe(PRIVATE_MENU_STALE_TIME);
    expect(PRIVATE_MENU_STALE_TIME).toBeGreaterThanOrEqual(60 * 60_000);
    expect(options.gcTime).toBe(PRIVATE_MENU_GC_TIME);
    expect(PRIVATE_MENU_GC_TIME).toBeGreaterThanOrEqual(PRIVATE_MENU_STALE_TIME);
    expect(options.refetchOnWindowFocus).toBe(false);
    expect(options.refetchOnReconnect).toBe(false);

    const service = vi.spyOn(menuService, "getPrivateMenus").mockResolvedValue({ success: true, data: mixedMenus });
    const client = makeQueryClient();
    try {
      const user: AuthUser = {
        id: "admin-1",
        name: "Admin User",
        email: "admin@example.com",
        phone: null,
        role: { name: "AD", label: "Admin" },
        userType: "employee",
        status: "active",
        isEmailVerified: true,
        isPhoneVerified: false,
        requiresProfileCompletion: false,
      };
      await prefetchPrivateMenus(client, user);
      expect(service).toHaveBeenCalledTimes(2);
      expect(service).toHaveBeenCalledWith("sidebar", expect.any(AbortSignal));
      expect(service).toHaveBeenCalledWith("topbar", expect.any(AbortSignal));

      const cachedSidebar = await client.fetchQuery(privateMenuOptions("admin-1", "admin", "sidebar"));
      const cachedTopbar = await client.fetchQuery(privateMenuOptions("admin-1", "admin", "topbar"));
      expect(cachedSidebar.map(item => item._id)).toEqual(["admin-dashboard", "catalogue"]);
      expect(cachedTopbar).toEqual([]);
      expect(service).toHaveBeenCalledTimes(2);
    } finally { client.clear(); }
  });

  it("persists and hydrates menu caches across reloads and clears on reset", async () => {
    const sessionStorage = createMemoryStorage();
    vi.stubGlobal("window", { sessionStorage });

    const topbarMenus = [menu("profile", { position: "topbar", url: "/profile" })];
    const service = vi.spyOn(menuService, "getPrivateMenus").mockImplementation(async (position) => ({
      success: true,
      data: position === "topbar" ? topbarMenus : mixedMenus,
    }));

    const firstClient = makeQueryClient();
    const unsubscribe = subscribePrivateMenuCache(firstClient);
    try {
      await firstClient.fetchQuery(privateMenuOptions("admin-1", "admin", "sidebar"));
      await firstClient.fetchQuery(privateMenuOptions("admin-1", "admin", "topbar"));
      expect(sessionStorage.getItem(MENU_CACHE_STORAGE_KEY)).not.toBeNull();

      const secondClient = makeQueryClient();
      try {
        hydratePrivateMenuCache(secondClient);
        const restoredSidebar = await secondClient.fetchQuery(privateMenuOptions("admin-1", "admin", "sidebar"));
        const restoredTopbar = await secondClient.fetchQuery(privateMenuOptions("admin-1", "admin", "topbar"));
        expect(restoredSidebar.map(item => item._id)).toEqual(["admin-dashboard", "catalogue"]);
        expect(restoredTopbar.map(item => item._id)).toEqual(["profile"]);
        expect(service).toHaveBeenCalledTimes(2);
      } finally { secondClient.clear(); }

      firstClient.clear();
      expect(sessionStorage.getItem(MENU_CACHE_STORAGE_KEY)).toBeNull();
    } finally {
      unsubscribe();
      clearPersistedPrivateMenus();
      firstClient.clear();
    }
  });

  it("discards expired or malformed persisted menu cache entries", () => {
    const sessionStorage = createMemoryStorage();
    vi.stubGlobal("window", { sessionStorage });

    sessionStorage.setItem(MENU_CACHE_STORAGE_KEY, "{broken-json");
    const client = makeQueryClient();
    try {
      hydratePrivateMenuCache(client);
      expect(sessionStorage.getItem(MENU_CACHE_STORAGE_KEY)).toBeNull();

      sessionStorage.setItem(MENU_CACHE_STORAGE_KEY, JSON.stringify({
        version: 1,
        state: {
          mutations: [],
          queries: [{
            queryKey: menuKeys.private("admin-1", "admin", "sidebar"),
            queryHash: JSON.stringify(menuKeys.private("admin-1", "admin", "sidebar")),
            state: { status: "success", data: mixedMenus, dataUpdatedAt: Date.now() - PRIVATE_MENU_GC_TIME - 1000 },
          }],
        },
      }));
      hydratePrivateMenuCache(client);
      expect(client.getQueryData(menuKeys.private("admin-1", "admin", "sidebar"))).toBeUndefined();
      expect(sessionStorage.getItem(MENU_CACHE_STORAGE_KEY)).toBeNull();
    } finally {
      clearPersistedPrivateMenus();
      client.clear();
    }
  });
});
