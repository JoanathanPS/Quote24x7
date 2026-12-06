"use client";

import * as React from "react";
import { rovingKeyDown } from "@/lib/roving";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, WarningCircle } from "@phosphor-icons/react";

import {
  useThread,
  useThreadMessages,
  useThreadRequirements,
  useQuote,
  useDeliveries,
  useThreadAiDecisions,
} from "@/hooks/use-api";
import { formatMoney } from "@/server/pricing/money";
import { formatDateTime, formatRelativeTime, formatShortRef, cn } from "@/lib/utils";
import type { RequirementField } from "@/types/domain";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { EmailBody } from "@/components/email-body";
import { MessageAttachmentsList } from "@/components/inbox/message-attachments";
import { getHumanStatus } from "@/components/inbox/thread-status";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/data-table";

type TabId = "needs" | "quote" | "reasoning";
const TABS: { id: TabId; label: string }[] = [
  { id: "needs", label: "Needs" },
  { id: "quote", label: "Quote" },
  { id: "reasoning", label: "Reasoning" },
];

const UNITS: { id: string; label: string; keys: string[]; unit: string }[] = [
  { id: "servers", label: "Servers", keys: ["server", "host"], unit: "servers" },
  { id: "websites", label: "Websites", keys: ["basic_monitor", "website"], unit: "monitors" },
  { id: "synthetics", label: "Synthetic checks", keys: ["advanced_monitor", "synthetic", "browser_transaction"], unit: "monitors" },
  { id: "network", label: "Network devices", keys: ["network"], unit: "devices" },
  { id: "applogs", label: "Log volume", keys: ["log", "applog"], unit: "GB a month" },
  { id: "rum", label: "Page views", keys: ["rum", "pageview"], unit: "a month" },
];

function fieldMark(f: RequirementField | undefined): { word: string; variant: "success" | "warning" | "danger" | "neutral" } {
  if (!f || f.value == null) return { word: "Not stated", variant: "neutral" };
  switch (f.state) {
    case "provided":
      return { word: "Stated", variant: "success" };
    case "inferred":
      return { word: "Assumed", variant: "warning" };
    case "missing":
      return { word: "Missing", variant: "danger" };
    case "conflicting":
      return { word: "Conflict", variant: "danger" };
    default:
      return { word: "Stated", variant: "success" };
  }
}

function shortValue(f: RequirementField | undefined): { main: string; note: string | null; missing?: boolean } {
  if (!f || f.value == null) return { main: "Unknown", note: null, missing: true };
  if (typeof f.value === "number") return { main: f.value.toLocaleString("en-IN"), note: null };
  const s = String(f.value).trim();
  const num = s.match(/^\d+/);
  if (num && num[0] === s) return { main: Number(s).toLocaleString("en-IN"), note: null };
  if (num && s.length > 20) return { main: num[0], note: s };
  if (s.length > 24) return { main: "Requested", note: s };
  return { main: s, note: null };
}

export default function ThreadDetailPage() {
  const params = useParams<{ id: string }>();
  const threadId = params?.id ?? "";

  const { data: thread, isLoading } = useThread(threadId);
  const { data: messages, isLoading: messagesLoading } = useThreadMessages(threadId);
  const { data: requirements } = useThreadRequirements(threadId);
  const { data: quote } = useQuote(thread?.quoteId ?? "");
  const { data: deliveries } = useDeliveries();
  const { data: decisions } = useThreadAiDecisions(threadId);

  const [tab, setTab] = React.useState<TabId>("needs");

  const deliveryStatus = React.useMemo(() => {
    const m = new Map<string, string>();
    for (const d of deliveries ?? []) if (d.id) m.set(d.id, d.status);
    return m;
  }, [deliveries]);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6" aria-busy="true" aria-label="Loading thread">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="mx-auto w-full max-w-6xl">
        <EmptyState
          icon={WarningCircle}
          title="Thread not found"
          description="This thread does not exist, or it was removed."
          action={
            <Button asChild>
              <Link href="/">Back to inbox</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const status = getHumanStatus(thread.status);
  const best = quote?.options.find((o) => o.optionType === "best_value") ?? quote?.options[0];
  const cheapest = quote?.options.find((o) => o.optionType === "lowest_cost");
  const ref = quote ? quote.shortRef || formatShortRef(quote.id) : null;
  const missing = requirements?.fields.filter((f) => f.state === "missing" || f.value == null) ?? [];
  const pending = requirements?.pendingQuestions ?? [];
  const unstated = UNITS.filter((u) => {
    const f = requirements?.fields.find((x) => u.keys.some((k) => x.key.toLowerCase().includes(k)));
    return !f || f.value == null;
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-[15px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Inbox
      </Link>

      {thread.status === "failed" && (
        <div role="alert" className="rounded-xl border border-danger p-4">
          <p className="text-[15px] font-semibold text-danger">Needs a human review</p>
          <p className="mt-1 text-[15px]">{thread.statusDetail || "Pricing stopped. Check the email and the needs list."}</p>
        </div>
      )}

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={status.variant}>{status.label}</Badge>
            <span className="font-mono text-[13px] text-muted-foreground">{thread.id}</span>
            <span className="text-[13px] text-muted-foreground">Round {thread.roundsUsed || 1} of 3</span>
          </div>
          <h1 className="mt-2 text-3xl font-semibold">{thread.subject}</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">
            {thread.senderName || "Unknown sender"}, {thread.senderEmail}
            {thread.organisation ? `, ${thread.organisation}` : ""}. Started {formatDateTime(thread.createdAt)}.
          </p>
        </div>
        {thread.quoteId && (
          <div className="flex gap-2">
            <Button asChild>
              <Link href={`/quotes/${thread.quoteId}`}>Open quote</Link>
            </Button>
            <Button asChild variant="outline">
              <a href={`/api/v1/quotes/${thread.quoteId}/pdf`} download={`Quote24x7-${ref}.pdf`}>
                PDF
              </a>
            </Button>
          </div>
        )}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        {/* Conversation */}
        <section aria-labelledby="conv-h" className="min-w-0 space-y-3">
          <h2 id="conv-h" className="text-xl font-semibold">
            Conversation <span className="text-[15px] font-normal text-muted-foreground">{messages?.length ?? thread.messageCount} messages</span>
          </h2>
          {messagesLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          ) : !messages || messages.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border-strong p-6 text-[15px] text-muted-foreground">
              No message text is stored for this thread yet.
            </p>
          ) : (
            <ol className="space-y-3">
              {messages.map((msg) => {
                const inbound = msg.direction === "inbound";
                const ds = msg.deliveryId ? deliveryStatus.get(msg.deliveryId) : null;
                return (
                  <li key={msg.id} className={cn("rounded-xl border bg-surface", inbound ? "border-border" : "border-pine")}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-3">
                      <p className="text-[15px]">
                        <span className="font-semibold">{inbound ? msg.fromName || msg.fromAddress : "Quote24x7"}</span>{" "}
                        <span className="text-muted-foreground">
                          {inbound ? "wrote" : `replied${ds ? `, ${ds}` : ""}`} to {msg.toAddresses.join(", ")}
                        </span>
                      </p>
                      <time className="text-[13px] text-muted-foreground" dateTime={msg.occurredAt} title={formatDateTime(msg.occurredAt)}>
                        {formatRelativeTime(msg.occurredAt)}
                      </time>
                    </div>
                    <div className="space-y-3 px-5 py-4">
                      <EmailBody text={msg.bodyText} className="text-[15px] leading-relaxed" />
                      {msg.attachments && msg.attachments.length > 0 && (
                        <MessageAttachmentsList attachments={msg.attachments} quoteId={thread.quoteId} />
                      )}
                      <details className="text-[13px] text-muted-foreground">
                        <summary className="flex min-h-11 items-center">Message headers</summary>
                        <dl className="mt-1 space-y-1 break-all font-mono">
                          <div>Message-ID: {msg.messageIdHeader || msg.providerMessageId}</div>
                          {msg.inReplyTo && <div>In-Reply-To: {msg.inReplyTo}</div>}
                          {msg.references && <div>References: {msg.references}</div>}
                          {msg.threadMatchMethod && <div>Matched by: {msg.threadMatchMethod}</div>}
                        </dl>
                      </details>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Inspector */}
        <section aria-label="Thread details" className="min-w-0 space-y-4 lg:sticky lg:top-4">
          <div role="tablist" onKeyDown={(e) => rovingKeyDown(e, "tab")} aria-label="Thread details" className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                className={cn(
                  "min-h-11 rounded-md px-4 text-[15px] transition-colors",
                  tab === t.id ? "bg-foreground font-semibold text-background" : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} className="rounded-xl border border-border bg-surface p-5">
            {tab === "needs" && (
              <div className="space-y-5">
                <ul className="grid grid-cols-2 gap-3">
                  {UNITS.map((u) => {
                    const f = requirements?.fields.find((x) => u.keys.some((k) => x.key.toLowerCase().includes(k)));
                    const mark = fieldMark(f);
                    const v = shortValue(f);
                    return (
                      <li key={u.id} className="rounded-lg border border-border p-3">
                        <p className="text-[13px] text-muted-foreground">{u.label}</p>
                        <p className={cn("mt-1 font-display text-2xl font-semibold tabular-nums", v.missing && "text-muted-foreground")}>{v.main}</p>
                        <p className="text-[13px] text-muted-foreground">{v.missing ? "Not in the email" : f?.unit || u.unit}</p>
                        <div className="mt-2">
                          <Badge variant={mark.variant}>{mark.word}</Badge>
                        </div>
                        {v.note && (
                          <p className="mt-1 line-clamp-2 text-[13px] text-muted-foreground" title={v.note}>
                            {v.note}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <div>
                  <h3 className="text-[15px] font-semibold">Still missing</h3>
                  {missing.length > 0 ? (
                    <p className="mt-1 text-[15px] text-muted-foreground">{missing.map((f) => f.label).join(", ")}.</p>
                  ) : (
                    <p className="mt-1 text-[15px] text-muted-foreground">
                      {unstated.length === UNITS.length
                        ? "No sizing details yet. The customer has not given any counts."
                        : unstated.length > 0
                          ? `Not stated: ${unstated.map((u) => u.label).join(", ")}.`
                          : "Nothing. Every sizing detail is accounted for."}
                    </p>
                  )}
                </div>

                {pending.length > 0 && (
                  <div>
                    <h3 className="text-[15px] font-semibold">Questions sent to the customer</h3>
                    <ul className="mt-1 space-y-2">
                      {pending.map((q) => (
                        <li key={q.id} className="text-[15px]">
                          “{q.question}”
                          <span className="block text-[13px] text-muted-foreground">Why: {q.reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {tab === "quote" &&
              (quote && best ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-[15px] text-muted-foreground">
                      <span className="font-mono text-[13px]">{ref}</span> · {best.planName} · billed {quote.billingPeriod}
                    </p>
                    <p className="mt-1 font-display text-4xl font-semibold tabular-nums">{formatMoney(best.total, quote.currency)}</p>
                  </div>
                  <div className="-mx-5 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead numeric>Qty</TableHead>
                          <TableHead numeric>Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {best.lineItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.description}</TableCell>
                            <TableCell numeric>{item.quantity}</TableCell>
                            <TableCell numeric className="font-semibold">
                              {formatMoney(item.lineTotal, quote.currency)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  {cheapest && cheapest.id !== best.id && (
                    <p className="text-[15px] text-muted-foreground">
                      A cheaper option, {cheapest.planName}, costs {formatMoney(cheapest.total, quote.currency)}. The recommended
                      one has more headroom.
                    </p>
                  )}
                  <Button asChild className="w-full">
                    <Link href={`/quotes/${quote.id}`}>See how it was priced</Link>
                  </Button>
                </div>
              ) : (
                <p className="text-[15px] text-muted-foreground">No quote yet. One appears once the email has enough detail to price.</p>
              ))}

            {tab === "reasoning" &&
              (decisions && decisions.length > 0 ? (
                <ul className="space-y-4">
                  {decisions.map((d) => (
                    <li key={d.id} className="space-y-1 text-[15px]">
                      <p className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold capitalize">{d.action}</span>
                        <span className="text-[13px] text-muted-foreground">{formatRelativeTime(d.createdAt)}</span>
                      </p>
                      <p className="text-muted-foreground">
                        Decided by {d.source === "gemini" ? `a language model (${d.model || "Gemini"})` : "fixed rules"}.
                      </p>
                      <p>{d.customerSummary}</p>
                      {d.identifiedNeeds && d.identifiedNeeds.length > 0 && (
                        <p className="text-muted-foreground">Needs found: {d.identifiedNeeds.join(", ")}.</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="space-y-1 text-[15px]">
                  <p className="font-semibold">Fixed rules only</p>
                  <p className="text-muted-foreground">
                    Needs were read into a fixed schema. The price comes from catalogue tiers and arithmetic, never from a model.
                  </p>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
