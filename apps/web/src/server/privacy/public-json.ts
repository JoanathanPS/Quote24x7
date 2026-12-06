import { NextResponse } from "next/server";
import { isAdminRequest } from "@/server/auth/admin";
import { maskEmails } from "./mask-emails";

/** NextResponse.json that masks customer emails unless the caller holds the admin token. */
export function publicJson<T>(request: Request, data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(isAdminRequest(request) ? data : maskEmails(data), init);
}
