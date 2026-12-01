import "server-only";

export function getBackendBaseUrl(): string {
  // NEXT_PUBLIC_API_URL remains a legacy fallback for existing deployments.
  const value = process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4186";
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("BACKEND_API_URL must be an absolute HTTP(S) URL");
  }
  return url.toString().replace(/\/$/, "");
}
