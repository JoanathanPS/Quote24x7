import type { NextRequest } from "next/server";
import { publicJson } from "@/server/privacy/public-json";
import { store } from "@/server/store/session-store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  await store.ensureInitializedAsync();
  const { id } = await params;
  const quote = store.getQuote(id);
  if (!quote) {
    return publicJson(request, 
      { error: `Quote not found: ${id}` },
      { status: 404 },
    );
  }

  return publicJson(request, quote);
}
