import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/api/backend", () => ({ fetchBackend: vi.fn() }));

import { fetchBackend } from "@/lib/api/backend";
import { POST as continueLogin } from "@/app/api/auth/continue/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as verifyOtp } from "@/app/api/auth/verify-otp/route";

function request(path: string, body: object) {
  return new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => vi.resetAllMocks());

describe("employee authentication routing", () => {
  it.each(["employee@example.com", "ARG100"])("discovers %s through the Employee schema endpoint", async (identifier) => {
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true, nextStep: "password" }));
    const response = await continueLogin(request("/api/auth/continue", { identifier }));
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/auth/emp/continue", {
      method: "POST", body: JSON.stringify({ identifier }),
    });
    expect(response.status).toBe(200);
  });

  it("uses employee password login and stores both tokens in HttpOnly cookies", async () => {
    const body = { identifier: "ARG100", password: "example-password" };
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true, accessToken: "access", refreshToken: "refresh", user: { id: "employee-1", userType: "employee" } }));
    const response = await login(request("/api/auth/login", body));
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/auth/emp/login", { method: "POST", body: JSON.stringify(body) });
    expect(await response.json()).toEqual({ success: true, user: { id: "employee-1", userType: "employee" } });
    expect(response.cookies.get("ems_access_token")).toMatchObject({ value: "access", httpOnly: true });
    expect(response.cookies.get("ems_refresh_token")).toMatchObject({ value: "refresh", httpOnly: true });
  });

  it("passes an employee OTP challenge through without creating a session", async () => {
    const challenge = { success: true, nextStep: "otp", challengeId: "employee-challenge" };
    vi.mocked(fetchBackend).mockResolvedValue(Response.json(challenge));
    const response = await login(request("/api/auth/login", { identifier: "ARG100", password: "example-password" }));
    expect(await response.json()).toEqual(challenge);
    expect(response.cookies.get("ems_access_token")).toBeUndefined();
  });

  it("keeps OTP verification on the existing shared backend endpoint", async () => {
    const body = { challengeId: "employee-challenge", code: "123456" };
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true, accessToken: "access" }));
    const response = await verifyOtp(request("/api/auth/verify-otp", body));
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/auth/login/verify-otp", { method: "POST", body: JSON.stringify(body) });
    expect(response.cookies.get("ems_access_token")?.httpOnly).toBe(true);
  });

  it("preserves employee-login rejection without falling back to general user login", async () => {
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ error: "Invalid email or password" }, { status: 401 }));
    const response = await login(request("/api/auth/login", { identifier: "customer@example.com", password: "example-password" }));
    expect(response.status).toBe(401);
    expect(fetchBackend).toHaveBeenCalledTimes(1);
    expect(response.cookies.get("ems_access_token")).toBeUndefined();
  });

  it("reports backend connection failure", async () => {
    vi.mocked(fetchBackend).mockRejectedValue(new Error("Connection refused"));
    const response = await continueLogin(request("/api/auth/continue", { identifier: "ARG100" }));
    expect(response.status).toBe(502);
  });
});
