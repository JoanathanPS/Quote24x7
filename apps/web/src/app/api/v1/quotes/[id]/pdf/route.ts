import { type NextRequest, NextResponse } from "next/server";
import { store } from "@/server/store/session-store";
import { renderQuotePdf } from "@/server/documents/pdf-renderer";
import type { OptionType } from "@/types/domain";
import { isAdminRequest } from "@/server/auth/admin";
import { maskEmailsInText } from "@/server/privacy/mask-emails";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  await store.ensureInitializedAsync();
  const { id } = await params;
  const quote = store.getQuote(id);
  if (!quote) {
    return NextResponse.json(
      { error: `Quote not found: ${id}` },
      { status: 404 },
    );
  }

  const { searchParams } = new URL(request.url);
  // Default to the option the customer was sent (the engine lists it first).
  const recommended = quote.options.find((o) => o.id === quote.recommendedOptionId) ?? quote.options[0];
  const option = (searchParams.get("option") as OptionType) || recommended?.optionType || "best_value";
  const isInline =
    searchParams.get("view") === "true" ||
    searchParams.get("inline") === "true" ||
    searchParams.get("download") === "false";

  const storedThread = quote.threadId ? store.getThread(quote.threadId) : undefined;
  // Public visitors get the customer's address masked, as in the JSON API.
  const thread =
    storedThread && !isAdminRequest(request)
      ? { ...storedThread, senderEmail: maskEmailsInText(storedThread.senderEmail).replace(/•/g, "*") }
      : storedThread;

  try {
    const pdfBuffer = await renderQuotePdf({
      quote,
      thread,
      selectedOptionType: option,
    });

    const filename = `Quote24x7-Proposal-${quote.id}.pdf`;
    const disposition = isInline
      ? `inline; filename="${filename}"`
      : `attachment; filename="${filename}"`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": disposition,
        "Content-Length": pdfBuffer.length.toString(),
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to render PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
