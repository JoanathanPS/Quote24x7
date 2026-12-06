import { type NextRequest, NextResponse } from "next/server";
import { store } from "@/server/store/session-store";
import { ADMIN_DENIED, isAdminRequest } from "@/server/auth/admin";

export async function GET() {
  await store.ensureInitializedAsync();
  store.flagAndRetryQueuedDeliveries();
  await store.refreshOutboundSendingPaused();
  const health = store.getHealth();
  return NextResponse.json(health);
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(ADMIN_DENIED, { status: 401 });
  }
  try {
    await store.ensureInitializedAsync();
    const body = await request.json();
    const paused =
      typeof body.outboundSendingPaused === "boolean"
        ? body.outboundSendingPaused
        : typeof body.paused === "boolean"
          ? body.paused
          : undefined;
    if (paused !== undefined) await store.persistOutboundSendingPaused(paused);
    const health = store.getHealth();
    return NextResponse.json(health);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: "Failed to update health settings", detail: message }, { status: 400 });
  }
}
