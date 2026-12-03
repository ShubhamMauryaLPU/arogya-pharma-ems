import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api/client";

afterEach(() => { vi.unstubAllGlobals(); });
describe("automatic session renewal", () => {
  it("refreshes once and retries a rejected protected API request", async () => {
    const mock = vi.fn().mockResolvedValueOnce(Response.json({ error: "Expired" }, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(Response.json({ success: true, employee: "current" }));
    vi.stubGlobal("fetch", mock);
    await expect(apiClient("/api/employees/me")).resolves.toMatchObject({ employee: "current" });
    expect(mock.mock.calls.map(call => call[0])).toEqual(["/api/employees/me", "/api/auth/refresh", "/api/employees/me"]);
  });
  it("coalesces simultaneous expired-session requests", async () => {
    let renewed = false;
    const mock = vi.fn(async (url: string) => {
      if (url === "/api/auth/refresh") { await new Promise(resolve => setTimeout(resolve, 5)); renewed = true; return Response.json({ success: true }); }
      return Response.json(renewed ? { success: true } : { error: "Expired" }, { status: renewed ? 200 : 401 });
    });
    vi.stubGlobal("fetch", mock);
    await Promise.all([apiClient("/api/auth/me"), apiClient("/api/employees")]);
    expect(mock.mock.calls.filter(call => call[0] === "/api/auth/refresh")).toHaveLength(1);
  });
  it("surfaces refresh outages as retryable service errors, not logout", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ error: "Expired" }, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ error: "Restarting" }, { status: 503 })));
    await expect(apiClient("/api/auth/me")).rejects.toMatchObject({ status: 503 });
  });
  it.each(["/api/auth/login", "/api/auth/continue", "/api/auth/verify-otp", "/api/auth/logout", "/api/auth/refresh"])("does not renew after an authentication operation is rejected: %s", async url => {
    const mock = vi.fn().mockResolvedValue(Response.json({ error: "Rejected" }, { status: 401 }));
    vi.stubGlobal("fetch", mock);
    await expect(apiClient(url, { method: "POST" })).rejects.toMatchObject({ status: 401 });
    expect(mock).toHaveBeenCalledTimes(1);
  });
  it("does not replay a mutation after a transient failure", async () => {
    const mock = vi.fn().mockResolvedValue(Response.json({ error: "Restarting" }, { status: 503 }));
    vi.stubGlobal("fetch", mock);
    await expect(apiClient("/api/employees", { method: "POST", body: "{}" })).rejects.toMatchObject({ status: 503 });
    expect(mock).toHaveBeenCalledTimes(1);
  });
});
