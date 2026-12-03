/** Read expiry only for cookie lifetime/renewal scheduling, never authorization.
 * The backend still verifies the signature, account and role on every session check. */
export function getTokenExpiry(token: string): number | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const value: unknown = JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, "=")));
    if (!value || typeof value !== "object" || !("exp" in value)) return null;
    return typeof value.exp === "number" && Number.isSafeInteger(value.exp) && value.exp >= 0 ? value.exp : null;
  } catch { return null; }
}

export function tokenCookieMaxAge(token: string, fallback: number, now = Date.now()): number {
  const expiry = getTokenExpiry(token);
  return expiry === null ? fallback : Math.max(0, expiry - Math.floor(now / 1000));
}
