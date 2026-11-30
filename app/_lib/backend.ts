export const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL?.replace(/\/$/, "") ??
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:4186";

export interface BackendRequestOptions extends RequestInit {
  accessToken?: string | null;
}

export async function fetchBackend(
  path: string,
  { accessToken, headers, ...init }: BackendRequestOptions = {},
): Promise<Response> {
  const url = `${BACKEND_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has("Content-Type") && init.body) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (accessToken) {
    requestHeaders.set("Authorization", `Bearer ${accessToken}`);
  }

  return fetch(url, {
    ...init,
    headers: requestHeaders,
    cache: "no-store",
  });
}
