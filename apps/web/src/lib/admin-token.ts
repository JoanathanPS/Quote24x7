/**
 * The operator's admin token, kept for this browser tab only (sessionStorage), so the
 * Settings and Knowledge pages can share it. Cleared when the tab closes.
 */
const KEY = "quote24x7-admin-token";

export function getAdminToken(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(KEY) ?? "";
}

export function setAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  if (token) window.sessionStorage.setItem(KEY, token);
  else window.sessionStorage.removeItem(KEY);
}

/** Authorization header for admin-only API calls, or nothing when no token is set. */
export function adminHeaders(): Record<string, string> {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const ADMIN_TOKEN_HINT = "Enter the admin token in Settings to do this.";
