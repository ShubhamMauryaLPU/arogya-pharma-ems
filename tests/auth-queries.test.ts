import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryObserver } from "@tanstack/react-query";
import { makeQueryClient } from "@/lib/query/client";
import { ApiError } from "@/lib/api/client";
import { authService } from "@/features/auth/services/auth.service";
import { authKeys, currentUserOptions, loginOptions, logoutOptions, verifyOtpOptions } from "@/features/auth/queries/auth-options";
import type { AuthUser } from "@/features/auth/types";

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

let client = makeQueryClient();

beforeEach(() => { client = makeQueryClient(); });
afterEach(() => {
  client.clear();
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
    expect(client.getQueryData(authKeys.session)).toBeUndefined();
  });

  it("fails an OTP response with no challenge", async () => {
    vi.spyOn(authService, "login").mockResolvedValue({ success: true, message: "OTP sent", nextStep: "otp" });
    await expect(client.getMutationCache().build(client, loginOptions(client)).execute({ identifier: user.email, password: "password" })).rejects.toThrow("Missing login challenge");
  });

  it("loads the verified user after OTP succeeds", async () => {
    vi.spyOn(authService, "verifyOtp").mockResolvedValue({ success: true, message: "Verified" });
    vi.spyOn(authService, "me").mockResolvedValue({ success: true, user });
    await client.getMutationCache().build(client, verifyOtpOptions(client)).execute({ challengeId: "challenge-1", code: "123456" });
    expect(client.getQueryData(authKeys.session)).toEqual(user);
  });

  it("clears cached data after successful logout", async () => {
    client.setQueryData(authKeys.session, user);
    client.setQueryData(["employees"], ["private data"]);
    vi.spyOn(authService, "logout").mockResolvedValue({ success: true, message: "Signed out" });
    await client.getMutationCache().build(client, logoutOptions(client)).execute(undefined);
    expect(client.getQueryCache().getAll()).toHaveLength(0);
  });

  it("reports failed logout without pretending the server session ended", async () => {
    client.setQueryData(authKeys.session, user);
    vi.spyOn(authService, "logout").mockRejectedValue(new ApiError("Offline", 502));
    await expect(client.getMutationCache().build(client, logoutOptions(client)).execute(undefined)).rejects.toThrow("Offline");
    expect(client.getQueryData(authKeys.session)).toEqual(user);
  });
});
