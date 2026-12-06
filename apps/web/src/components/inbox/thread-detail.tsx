"use client";

import * as React from "react";
import Link from "next/link";

import { cn, formatDateTime, formatRelativeTime, formatShortRef } from "@/lib/utils";
import { formatMoney } from "@/server/pricing/money";
import { useThreadMessages, useThreadRequirements } from "@/hooks/use-api";
import type { EmailThread, FieldState, RequirementField } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmailBody } from "@/components/email-body";
import { MessageAttachmentsList } from "@/components/inbox/message-attachments";
import { getHumanStatus } from "@/components/inbox/thread-status";

const FIELD_WORD: Record<FieldState, { word: string; variant: "success" | "info" | "warning" | "danger" }> = {
  provided: { word: "Stated", variant: "success" },
  inferred: { word: "Assumed", variant: "info" },
  missing: { word: "Missing", variant: "warning" },
  conflicting: { word: "Conflict", variant: "danger" },
};

function formatValue(f: RequirementField): string {
  if (f.value == null || f.value === "") return "Not given";
  const n = typeof f.value === "number" ? f.value.toLocaleString("en-IN") : f.value;
  return f.unit ? `${n} ${f.unit}` : String(n);
}

export function ThreadDetail({ thread }: { thread: EmailThread }) {
  const { data: messages, isLoading: messagesLoading } = useThreadMessages(thread.id);
  const { data: requirements, isLoading: reqsLoading } = useThreadRequirements(thread.id);
  const status = getHumanStatus(thread.status);

  const fields = requirements?.fields ?? [];
  const known = fields.filter((f) => f.state !== "missing");
  const missing = fields.filter((f) => f.state === "missing");

  return (
    <article className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-surface">
      <header className="shrink-0 border-b border-border px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <Badge variant={status.variant}>{status.label}</Badge>
              <span className="font-mono text-[13px] text-subtle-foreground">{thread.id}</span>
            </div>
            <h2 className="mt-2 text-2xl font-semibold leading-tight text-foreground">{thread.subject}</h2>
            <p className="mt-1 text-[15px] text-muted-foreground">
              {thread.senderName || "Unknown sender"}
              {thread.organisation ? `, ${thread.organisation}` : ""} ·{" "}
              {thread.senderEmail.includes("•") ? (
                // Masked for public visitors; a mailto link would point nowhere.
                <span>{thread.senderEmail}</span>
              ) : (
                <a href={`mailto:${thread.senderEmail}`} className="underline underline-offset-2 hover:text-foreground">
                  {thread.senderEmail}
                </a>
              )}{" "}
              · {formatDateTime(thread.lastMessageAt || thread.updatedAt)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {thread.quoteId && (
              <Button asChild>
                <a
                  href={`/api/v1/quotes/${thread.quoteId}/pdf`}
                  download={`Quote24x7-Proposal-${formatShortRef(thread.quoteId)}.pdf`}
                >
                  PDF quote
                </a>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href={`/threads/${thread.id}`}>Open thread</Link>
            </Button>
          </div>
        </div>

        {thread.quoteTotal != null && thread.currency && (
          <p className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-4xl font-semibold tabular-nums tracking-tight text-foreground">
              {formatMoney(thread.quoteTotal, thread.currency)}
            </span>
            <span className="text-[15px] text-muted-foreground">quoted</span>
          </p>
        )}

        {(thread.status === "failed" || thread.status === "unsupported") && (
          <p className="mt-4 rounded-md bg-danger-soft px-3 py-2 text-[15px] text-danger-soft-foreground">
            {thread.statusDetail || "This request needs a person to review it."}
          </p>
        )}
      </header>

      <div tabIndex={0} role="region" aria-label="Thread preview" className="min-h-0 flex-1 overflow-y-auto">
        <section aria-labelledby="understood-h" className="border-b border-border px-6 py-5">
          <h3 id="understood-h" className="text-lg font-semibold">
            What we understood
          </h3>
          {reqsLoading ? (
            <div className="mt-3 space-y-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-3/5" />
            </div>
          ) : fields.length === 0 ? (
            <p className="mt-2 text-[15px] text-muted-foreground">
              Nothing extracted yet. Requirements appear once the email is read.
            </p>
          ) : (
            <>
              <dl className="mt-3 divide-y divide-border">
                {known.map((f) => {
                  const w = FIELD_WORD[f.state];
                  return (
                    <div key={f.key} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-2.5 sm:grid-cols-[14rem_1fr_auto]">
                      <dt className="text-[15px] text-muted-foreground">{f.label}</dt>
                      <dd className="order-3 col-span-2 text-[13px] italic text-subtle-foreground sm:order-none sm:col-span-1 sm:not-italic sm:text-[15px] sm:text-foreground">
                        <span className="hidden font-medium text-foreground sm:inline">{formatValue(f)}</span>
                        {f.evidence && <span className="sm:ml-2 sm:text-subtle-foreground">“{f.evidence}”</span>}
                      </dd>
                      <dd className="flex items-center justify-end gap-2 sm:order-none">
                        <span className="font-medium text-foreground sm:hidden">{formatValue(f)}</span>
                        <Badge variant={w.variant}>{w.word}</Badge>
                      </dd>
                    </div>
                  );
                })}
              </dl>
              {missing.length > 0 && (
                <p className="mt-3 text-[15px] text-warning-soft-foreground">
                  <span className="font-semibold">Still needed:</span> {missing.map((m) => m.label).join(", ")}.
                  {thread.status === "awaiting_reply" && " A clarification email has been sent."}
                </p>
              )}
            </>
          )}
        </section>

        <section aria-labelledby="convo-h" className="px-6 py-5">
          <h3 id="convo-h" className="text-lg font-semibold">
            Conversation
          </h3>
          {messagesLoading ? (
            <div className="mt-3 space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : !messages || messages.length === 0 ? (
            <p className="mt-2 text-[15px] text-muted-foreground">No messages in this thread yet.</p>
          ) : (
            <ol className="mt-3 space-y-3">
              {messages.map((msg) => {
                const inbound = msg.direction === "inbound";
                return (
                  <li
                    key={msg.id}
                    className={cn(
                      "rounded-lg border px-4 py-3",
                      inbound ? "border-border bg-surface" : "border-border bg-surface-sunken"
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-3 text-[13px] text-subtle-foreground">
                      <span>
                        <span className="font-semibold text-foreground">
                          {inbound ? msg.fromName || msg.fromAddress : "Quote24x7"}
                        </span>
                        {" to "}
                        {msg.toAddresses[0] || "Quote24x7"}
                      </span>
                      <time dateTime={msg.occurredAt} title={formatDateTime(msg.occurredAt)}>
                        {formatRelativeTime(msg.occurredAt)}
                      </time>
                    </div>
                    <EmailBody text={msg.bodyText} className="mt-2 text-[15px] leading-relaxed text-foreground" />
                    {msg.attachments && msg.attachments.length > 0 && (
                      <MessageAttachmentsList attachments={msg.attachments} quoteId={thread.quoteId} />
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </article>
  );
}
