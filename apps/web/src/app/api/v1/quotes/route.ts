import type { NextRequest } from "next/server";
import { publicJson } from "@/server/privacy/public-json";
import { store } from "@/server/store/session-store";

export async function GET(request: NextRequest) {
  await store.ensureInitializedAsync();
  const quotes = store.getQuotes();
  return publicJson(request, quotes);
}
