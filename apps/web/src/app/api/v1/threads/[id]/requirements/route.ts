import type { NextRequest } from "next/server";
import { publicJson } from "@/server/privacy/public-json";
import { store } from "@/server/store/session-store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await store.ensureInitializedAsync();
  const thread = store.getThread(id);
  if (!thread) {
    return publicJson(request, 
      { error: `Thread not found: ${id}` },
      { status: 404 },
    );
  }

  const profile = store.getProfile(id);
  if (!profile) {
    return publicJson(request, null);
  }

  return publicJson(request, profile);
}
