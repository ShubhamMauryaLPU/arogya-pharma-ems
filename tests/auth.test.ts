import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/dal", () => ({ getVerifiedSession: vi.fn() }));

import { canAccessArea, getRoleHomePath, normalizeEmployeeRole } from "@/lib/auth/rbac";
import { getVerifiedSession } from "@/lib/auth/dal";
import { authorizeApi } from "@/lib/auth/api-guard";
import { createAuthResponse } from "@/lib/auth/response";
import { proxy } from "@/proxy";

describe("role policy", () => {
  it.each([
    ["SA", "super_admin", "/admin/dashboard"],
    [" AD ", "admin", "/admin/dashboard"],
    ["staff", "staff", "/employee/dashboard"],
    ["DOCTOR", "doctor", "/employee/dashboard"],
    ["pharmacist", "pharmacist", "/employee/dashboard"],
    ["delivery_partner", "delivery_partner", "/employee/dashboard"],
  ])("normalizes %s and chooses its home", (input, role, home) => {
    expect(normalizeEmployeeRole(input)).toBe(role);
    expect(getRoleHomePath({ name: input, label: input, menuBasePath: home.replace("/dashboard", "") })).toBe(home);
  });

  it.each(["staff", "doctor", "pharmacist", "delivery_partner"])("limits %s to employee/common", (role) => {
    expect(canAccessArea(role, "admin")).toBe(false);
    expect(canAccessArea(role, "superadmin")).toBe(false);
    expect(canAccessArea(role, "employee")).toBe(true);
    expect(canAccessArea(role, "common")).toBe(true);
  });

  it("preserves admin inheritance and allows custom employee roles without admin privileges", () => {
    expect(canAccessArea("admin", "superadmin")).toBe(false);
    expect(canAccessArea("super_admin", "admin")).toBe(true);
    expect(canAccessArea("warehouse_manager", "common")).toBe(true);
    expect(canAccessArea("warehouse_manager", "admin")).toBe(false);
    for (const role of [null, "customer", "CUS"]) {
      expect(canAccessArea(role, "common")).toBe(false);
    }
  });
});

describe("API authorization", () => {
  beforeEach(() => vi.resetAllMocks());

  it("returns JSON 401 for an invalid session", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue(null);
    const result = await authorizeApi("admin");
    expect(result.response?.status).toBe(401);
  });

  it("returns 403 for an employee requesting admin resources", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({ role: "staff", accessToken: "token", user: { id: "staff-1" } } as Awaited<ReturnType<typeof getVerifiedSession>>);
    expect((await authorizeApi("admin")).response?.status).toBe(403);
  });

  it("allows a superadmin to use admin APIs", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({ role: "super_admin", accessToken: "token", user: { id: "admin-1" } } as Awaited<ReturnType<typeof getVerifiedSession>>);
    expect((await authorizeApi("admin")).session?.accessToken).toBe("token");
  });
});

describe("session responses", () => {
  it("stores tokens in HttpOnly cookies and omits them from JSON", async () => {
    const response = createAuthResponse({ success: true, accessToken: "access", refreshToken: "refresh" }, 200);
    expect(await response.json()).toEqual({ success: true });
    expect(response.cookies.get("ems_access_token")).toMatchObject({ value: "access", httpOnly: true, sameSite: "lax" });
    expect(response.cookies.get("ems_refresh_token")).toMatchObject({ value: "refresh", httpOnly: true });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("does not create a session from failed authentication", () => {
    const response = createAuthResponse({ accessToken: "invalid" }, 401);
    expect(response.cookies.get("ems_access_token")).toBeUndefined();
  });
});

describe("proxy routing", () => {
  it("redirects unauthenticated protected requests to login", () => {
    const response = proxy(new NextRequest("http://localhost/admin/employees"));
    expect(response.headers.get("location")).toBe("http://localhost/login");
  });

  it("leaves login accessible with a rejected or stale cookie", () => {
    const request = new NextRequest("http://localhost/login", { headers: { cookie: "ems_access_token=stale" } });
    expect(proxy(request).headers.get("location")).toBeNull();
  });
});
