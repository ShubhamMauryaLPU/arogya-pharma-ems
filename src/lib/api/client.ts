export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

let refreshInFlight: Promise<void> | null = null;

/** One refresh per tab; Web Locks serialize refresh rotation across tabs. */
export function refreshSession(): Promise<void> {
  if (refreshInFlight) return refreshInFlight;
  const perform = async () => {
    let response: Response;
    try {
      response = await fetch("/api/auth/refresh", { method: "POST", credentials: "include" });
    } catch {
      throw new ApiError("Authentication service is temporarily unavailable. Please retry.", 503);
    }
    if (!response.ok) {
      const status = response.status === 401 || response.status === 403 ? response.status : 503;
      throw new ApiError(status === 503 ? "Authentication service is temporarily unavailable. Please retry." : "Please sign in again.", status);
    }
  };
  const operation = (async (): Promise<void> => {
    if (typeof navigator !== "undefined" && navigator.locks) {
      await navigator.locks.request("arogya-ems-session-refresh", perform);
    } else {
      await perform();
    }
  })();
  refreshInFlight = operation;
  void operation.then(() => { refreshInFlight = null; }, () => { refreshInFlight = null; });
  return operation;
}

const authOperations = new Set(["/api/auth/login", "/api/auth/continue", "/api/auth/verify-otp", "/api/auth/logout", "/api/auth/refresh"]);

export async function apiClient<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const headers = new Headers(options?.headers);
  if (!headers.has("Content-Type") && options?.body) {
    headers.set("Content-Type", "application/json");
  }

  const request = {
    ...options,
    headers,
    credentials: "include" as const,
  };
  let response = await fetch(url, request);
  const path = url.split(/[?#]/, 1)[0];
  if (response.status === 401 && path.startsWith("/api/") && !authOperations.has(path) && !options?.signal?.aborted) {
    await refreshSession();
    if (options?.signal?.aborted) throw new DOMException("The request was cancelled", "AbortError");
    // Retry only after authentication rejected the first request, never on a
    // transient failure or an ambiguous mutation/network error.
    response = await fetch(url, request);
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
        ? payload.error
        : null) ??
      (payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string"
        ? payload.message
        : null) ??
      response.statusText;
    throw new ApiError(message || "Request failed", response.status);
  }

  return payload as T;
}
