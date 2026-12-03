import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@/lib/api/backend", () => ({ fetchBackend: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(`redirect:${path}`); } }));
import { cookies } from "next/headers";
import { fetchBackend } from "@/lib/api/backend";
import { getVerifiedSession, requireAuth } from "@/lib/auth/dal";
import { authorizeApi } from "@/lib/auth/api-guard";
import { SessionRefreshRequiredError, SessionUnavailableError } from "@/lib/auth/session-errors";
import { createAuthResponse } from "@/lib/auth/response";
import { getTokenExpiry, tokenCookieMaxAge } from "@/lib/auth/token-expiry";
import { safeSessionReturnPath } from "@/lib/auth/return-path";
import { proxy } from "@/proxy";
import { POST as refreshRoute } from "@/app/api/auth/refresh/route";

const user = { id: "employee-1", userType: "employee", role: { name: "SA", label: "Super Admin", menuBasePath: "/admin" } };
const jwt = (exp: number) => `${Buffer.from('{"alg":"HS256"}').toString("base64url")}.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.test-signature`;
function cookieValues(values: Record<string, string>) {
  vi.mocked(cookies).mockResolvedValue({ get: (key: string) => values[key] ? { name: key, value: values[key] } : undefined } as Awaited<ReturnType<typeof cookies>>);
}
beforeEach(() => { vi.resetAllMocks(); cookieValues({ ems_access_token: "access" }); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("restart-safe session verification", () => {
  it("does not report a network outage as an invalid session", async () => {
    vi.mocked(fetchBackend).mockRejectedValue(new TypeError("Connection refused"));
    await expect(getVerifiedSession()).rejects.toBeInstanceOf(SessionUnavailableError);
    await expect(requireAuth()).rejects.toBeInstanceOf(SessionUnavailableError);
    const auth = await authorizeApi("admin");
    expect(auth.response?.status).toBe(503);
    expect(auth.response?.cookies.getAll()).toEqual([]);
  });
  it.each([429, 500, 502, 503])("preserves the session during backend HTTP %s", async status => {
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ error: "Unavailable" }, { status }));
    await expect(getVerifiedSession()).rejects.toBeInstanceOf(SessionUnavailableError);
  });
  it("continues using the same cookie after the backend recovers", async () => {
    vi.mocked(fetchBackend).mockRejectedValueOnce(new Error("Restarting"))
      .mockResolvedValueOnce(Response.json({ success: true, user }));
    await expect(getVerifiedSession()).rejects.toBeInstanceOf(SessionUnavailableError);
    await expect(getVerifiedSession()).resolves.toMatchObject({ user, accessToken: "access" });
    expect(vi.mocked(fetchBackend).mock.calls[1][1]?.accessToken).toBe("access");
  });
  it("keeps malformed service responses distinct from logged-out accounts", async () => {
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true }));
    await expect(getVerifiedSession()).rejects.toBeInstanceOf(SessionUnavailableError);
  });
  it("still rejects an invalid access token when no renewal credential exists", async () => {
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ error: "Invalid token" }, { status: 401 }));
    await expect(getVerifiedSession()).resolves.toBeNull();
    await expect(requireAuth()).rejects.toThrow("redirect:/login");
  });
  it.each([true, false])("routes expired or missing access tokens through renewal (access present: %s)", async accessPresent => {
    cookieValues({ ems_refresh_token: "refresh", ...(accessPresent ? { ems_access_token: "expired" } : {}) });
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ error: "Expired" }, { status: 401 }));
    await expect(getVerifiedSession()).rejects.toBeInstanceOf(SessionRefreshRequiredError);
    await expect(requireAuth()).rejects.toThrow("redirect:/session/renew");
    expect((await authorizeApi("common")).response?.status).toBe(401);
  });
});

describe("cookie lifetime and renewal navigation", () => {
  it("matches access and refresh cookie lifetime to actual token expiration", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-04T00:00:00Z"));
    const now = Math.floor(Date.now() / 1000);
    const response = createAuthResponse({ success: true, accessToken: jwt(now + 86400), refreshToken: jwt(now + 3600) }, 200);
    expect(response.cookies.get("ems_access_token")?.maxAge).toBe(86400);
    expect(response.cookies.get("ems_refresh_token")?.maxAge).toBe(3600);
    expect(tokenCookieMaxAge(jwt(now - 1), 900)).toBe(0);
    expect(getTokenExpiry("not-a-token")).toBeNull();
    expect(tokenCookieMaxAge("not-a-token", 900)).toBe(900);
  });
  it("renews a missing access cookie before redirecting to login, preserving the original URL", () => {
    const response = proxy(new NextRequest("http://localhost/operations/warehouse/orders?tab=open", {
      headers: { cookie: "ems_refresh_token=refresh" },
    }));
    const destination = new URL(response.headers.get("location")!);
    expect(destination.pathname).toBe("/session/renew");
    expect(destination.searchParams.get("returnTo")).toBe("/operations/warehouse/orders?tab=open");
  });
  it("uses token expiry only to schedule renewal and leaves fresh tokens for backend verification", () => {
    const expired = jwt(Math.floor(Date.now() / 1000) - 1);
    const request = new NextRequest("http://localhost/admin/dashboard", { headers: { cookie: `ems_access_token=${expired}; ems_refresh_token=refresh` } });
    expect(proxy(request).headers.get("location")).toContain("/session/renew");
    const fresh = jwt(Math.floor(Date.now() / 1000) + 100);
    expect(proxy(new NextRequest(request.url, { headers: { cookie: `ems_access_token=${fresh}; ems_refresh_token=refresh` } })).headers.get("location")).toBeNull();
  });
  it.each(["//evil.example", "/%2fexample.com", "/../admin", "/api/auth/logout", "/session/renew?returnTo=/login", "/login"])("does not accept unsafe or looping renewal destinations: %s", value => {
    expect(safeSessionReturnPath(value)).toBe("/dashboard");
  });
});

describe("refresh cookie persistence", () => {
  const request = () => new NextRequest("http://localhost/api/auth/refresh", { method: "POST" });
  beforeEach(() => cookieValues({ ems_refresh_token: "refresh-for-reliability-test", ems_access_token: "expired" }));
  it.each(["network", 500, 503])("does not delete cookies or force login during %s errors", async status => {
    if (status === "network") vi.mocked(fetchBackend).mockRejectedValue(new Error("Restarting"));
    else vi.mocked(fetchBackend).mockResolvedValue(Response.json({ error: "Restarting" }, { status: status as number }));
    const response = await refreshRoute(request());
    expect(response.status).toBe(503);
    expect(response.cookies.getAll()).toEqual([]);
  });
  it("clears cookies only after the backend rejects the refresh credential", async () => {
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ error: "Refresh expired" }, { status: 401 }));
    const response = await refreshRoute(request());
    expect(response.status).toBe(401);
    expect(response.cookies.get("ems_refresh_token")?.value).toBe("");
    expect(response.cookies.get("ems_access_token")?.value).toBe("");
  });
  it("coalesces concurrent refresh rotation for the same credential", async () => {
    let complete!: (response: Response) => void;
    vi.mocked(fetchBackend).mockImplementation(() => new Promise(resolve => { complete = resolve; }));
    const first = refreshRoute(request());
    const second = refreshRoute(request());
    await vi.waitFor(() => expect(fetchBackend).toHaveBeenCalledTimes(1));
    complete(Response.json({ success: true, accessToken: "new-access", refreshToken: "new-refresh" }));
    const responses = await Promise.all([first, second]);
    for (const response of responses) {
      expect(response.status).toBe(200);
      expect(response.cookies.get("ems_access_token")?.value).toBe("new-access");
      expect(await response.json()).not.toHaveProperty("accessToken");
    }
  });
  it("rejects cross-origin refresh without clearing cookies or calling the backend", async () => {
    const response = await refreshRoute(new NextRequest(request().url, { method: "POST", headers: { origin: "https://evil.example" } }));
    expect(response.status).toBe(403);
    expect(response.cookies.getAll()).toEqual([]);
    expect(fetchBackend).not.toHaveBeenCalled();
  });
});
