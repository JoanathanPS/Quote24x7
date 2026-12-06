"use client";

import * as React from "react";
import Link from "next/link";
import { MagnifyingGlass, Receipt } from "@phosphor-icons/react";

import { useQuotes } from "@/hooks/use-api";
import { formatMoney } from "@/server/pricing/money";
import { formatDateTime, formatShortRef } from "@/lib/utils";
import type { QuoteStatus } from "@/types/domain";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

type StatusVariant = "default" | "success" | "warning" | "danger" | "info" | "neutral";

function getStatus(status: QuoteStatus): { label: string; variant: StatusVariant } {
  switch (status) {
    case "validated":
      return { label: "Validated", variant: "success" };
    case "estimate":
      return { label: "Estimate", variant: "info" };
    case "sent":
      return { label: "Sent", variant: "success" };
    case "delivery_failed":
      return { label: "Not delivered", variant: "danger" };
    case "superseded":
      return { label: "Replaced", variant: "neutral" };
    default:
      return { label: status, variant: "default" };
  }
}

export default function QuotesPage() {
  const { data: quotes, isLoading, isError, refetch } = useQuotes();
  const [search, setSearch] = React.useState("");

  const visible = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!quotes) return [];
    if (!q) return quotes;
    return quotes.filter((quote) => {
      const ref = (quote.shortRef || formatShortRef(quote.id)).toLowerCase();
      return (
        ref.includes(q) ||
        quote.id.toLowerCase().includes(q) ||
        quote.threadId.toLowerCase().includes(q) ||
        quote.options.some((o) => o.planName.toLowerCase().includes(q))
      );
    });
  }, [quotes, search]);

  const summary = React.useMemo(() => {
    if (!quotes) return "Loading quotes.";
    const validated = quotes.filter((q) => q.status === "validated" || q.status === "sent").length;
    return `${quotes.length} quotes, ${validated} validated against the catalogue.`;
  }, [quotes]);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Quotes</h1>
          <p className="mt-1 text-[15px] text-muted-foreground" aria-live="polite">
            {summary}
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <label htmlFor="quote-search" className="sr-only">
            Search quotes
          </label>
          <MagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground"
          />
          <input
            id="quote-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, thread, plan"
            className="h-11 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-[15px] placeholder:text-subtle-foreground focus-visible:outline-2 focus-visible:outline-offset-0"
          />
        </div>
      </header>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-surface">
        {isLoading ? (
          <ul className="divide-y divide-border" aria-busy="true" aria-label="Loading quotes">
            {[1, 2, 3, 4].map((i) => (
              <li key={i} className="space-y-2 px-5 py-5">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
              </li>
            ))}
          </ul>
        ) : isError ? (
          <EmptyState
            icon={Receipt}
            title="Could not load quotes"
            description="The quote list did not respond. Try again."
            action={
              <Button variant="outline" onClick={() => void refetch()}>
                Try again
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={search.trim() ? "No quotes match" : "No quotes yet"}
            description={
              search.trim()
                ? "Clear the search to see every quote."
                : "A quote appears here once a customer email has enough detail to price."
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {visible.map((quote) => {
              const status = getStatus(quote.status);
              const best = quote.options.find((o) => o.optionType === "best_value") ?? quote.options[0];
              const ref = quote.shortRef || formatShortRef(quote.id);
              return (
                <li key={quote.id} className="flex flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Link
                        href={`/quotes/${quote.id}`}
                        className="font-display text-xl font-semibold text-foreground hover:underline underline-offset-4"
                      >
                        {best?.planName ?? "Customer quote"}
                      </Link>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                    <p className="mt-1 text-[15px] text-muted-foreground">
                      <span className="font-mono text-[13px]">{ref}</span> · {formatDateTime(quote.createdAt)} ·{" "}
                      <Link href={`/threads/${quote.threadId}`} className="underline underline-offset-2 hover:text-foreground">
                        Open thread
                      </Link>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 md:justify-end">
                    <div className="md:text-right">
                      <p className="font-display text-3xl font-semibold tabular-nums leading-none text-foreground">
                        {best ? formatMoney(best.total, quote.currency) : "No total"}
                      </p>
                      <p className="mt-1 text-[13px] text-subtle-foreground">per {quote.billingPeriod}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button asChild>
                        <Link href={`/quotes/${quote.id}`}>Review</Link>
                      </Button>
                      <Button asChild variant="outline">
                        <a href={`/api/v1/quotes/${quote.id}/pdf`} download={`Quote24x7-${ref}.pdf`}>
                          PDF
                        </a>
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
