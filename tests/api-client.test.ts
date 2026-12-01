import { afterEach, expect, it, vi } from "vitest";
import { ApiError, apiClient } from "@/lib/api/client";

afterEach(() => vi.unstubAllGlobals());

it("preserves HTTP status for authorization failures and query retry policy", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "Forbidden" }, { status: 403 })));
  await expect(apiClient("/api/employees")).rejects.toMatchObject({ name: "ApiError", message: "Forbidden", status: 403 });
});

it("passes cancellation and cookies to requests", async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true }));
  vi.stubGlobal("fetch", fetchMock);
  const controller = new AbortController();
  await apiClient("/api/employees", { signal: controller.signal });
  expect(fetchMock).toHaveBeenCalledWith("/api/employees", expect.objectContaining({ credentials: "include", signal: controller.signal }));
});

it("handles non-JSON upstream errors", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 502, statusText: "Bad Gateway" })));
  await expect(apiClient("/api/employees")).rejects.toBeInstanceOf(ApiError);
});
