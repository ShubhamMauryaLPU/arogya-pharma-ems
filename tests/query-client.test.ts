import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { getQueryClient, makeQueryClient } from "@/lib/query/client";

afterEach(() => vi.unstubAllGlobals());

describe("query client lifecycle", () => {
  it("isolates server caches between requests", () => {
    const first = getQueryClient();
    const second = getQueryClient();
    first.setQueryData(["private"], "user-one");
    expect(second).not.toBe(first);
    expect(second.getQueryData(["private"])).toBeUndefined();
    first.clear();
    second.clear();
  });

  it("preserves the browser client across provider renders", () => {
    vi.stubGlobal("window", {});
    const first = getQueryClient();
    first.setQueryData(["employees"], ["cached"]);
    const second = getQueryClient();
    expect(second).toBe(first);
    expect(second.getQueryData(["employees"])).toEqual(["cached"]);
    first.clear();
  });
});

describe("query retries", () => {
  it.each([401, 403, 404, 422])("does not retry HTTP %s", async (status) => {
    const client = makeQueryClient();
    const queryFn = vi.fn().mockRejectedValue(new ApiError("Rejected", status));
    await expect(client.fetchQuery({ queryKey: ["failure"], queryFn, retryDelay: 0 })).rejects.toMatchObject({ status });
    expect(queryFn).toHaveBeenCalledTimes(1);
    client.clear();
  });

  it("retries a transient failure once", async () => {
    const client = makeQueryClient();
    const queryFn = vi.fn().mockRejectedValueOnce(new ApiError("Unavailable", 502)).mockResolvedValue("recovered");
    await expect(client.fetchQuery({ queryKey: ["recover"], queryFn, retryDelay: 0 })).resolves.toBe("recovered");
    expect(queryFn).toHaveBeenCalledTimes(2);
    client.clear();
  });

  it("does not replay failed writes", async () => {
    const client = makeQueryClient();
    const mutationFn = vi.fn().mockRejectedValue(new ApiError("Unavailable", 502));
    const mutation = client.getMutationCache().build(client, { mutationFn });
    await expect(mutation.execute(undefined)).rejects.toThrow("Unavailable");
    expect(mutationFn).toHaveBeenCalledTimes(1);
    client.clear();
  });
});
