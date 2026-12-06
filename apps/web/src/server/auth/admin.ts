import { timingSafeEqual } from "node:crypto";

/**
 * Admin check for operator-only routes (reset, test dispatch, simulated inbound).
 *
 * The caller sends `Authorization: Bearer <ADMIN_TOKEN>`. When ADMIN_TOKEN is not
 * set, admin routes stay open in local development and closed in production, so a
 * missing variable can never expose a destructive route on the live site.
 */
export function isAdminRequest(request: Request): boolean {
  const expected = process.env.ADMIN_TOKEN?.trim();
  if (!expected) return process.env.NODE_ENV !== "production";

  const header = request.headers.get("authorization") ?? "";
  const given = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const ADMIN_DENIED = { error: "Unauthorized: admin token required." } as const;
