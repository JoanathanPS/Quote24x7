"use client";

import * as React from "react";
import { rovingKeyDown } from "@/lib/roving";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, WarningCircle } from "@phosphor-icons/react";

import { useQuote, useThread, useThreadRequirements } from "@/hooks/use-api";
import { formatMoney } from "@/server/pricing/money";
import { formatDateTime, formatShortRef, cn, plainText, headlineOption } from "@/lib/utils";
import type { OptionType, PricingStatus, QuoteOption, QuoteStatus } from "@/types/domain";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/data-table";
import { QuoteTrace } from "@/components/quotes/quote-trace";

type Variant = "default" | "success" | "warning" | "danger" | "info" | "neutral";

function quoteStatus(status: QuoteStatus): { label: string; variant: Variant } {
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

function pricingStatus(status: PricingStatus): { label: string; note: string | null; variant: Variant } {
  switch (status) {
    case "demo_unverified":
      return {
        label: "Demo catalogue",
        note: "Prices come from public marketing pages and are not verified by Zoho.",
        variant: "warning",
      };
    case "research_estimate":
      return { label: "Research estimate", note: "Prices are an indicative estimate.", variant: "info" };
    case "authorized":
      return { label: "Authorised", note: null, variant: "success" };
    default:
      return { label: status, note: null, variant: "neutral" };
  }
}

function optionTitle(t: OptionType): string {
  switch (t) {
    case "best_value":
      return "Best value";
    case "lowest_cost":
      return "Lowest cost";
    case "best_coverage":
      return "Most headroom";
    default:
      return "Option";
  }
}

function Section({ id, title, hint, children }: { id: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-6 py-4">
        <h2 id={id} className="text-xl font-semibold">
          {title}
        </h2>
        {hint && <p className="mt-0.5 text-[15px] text-muted-foreground">{hint}</p>}
      </div>
      <div className="p-6">{children}</div>
    </section>
  );
}

export default function QuoteDetailPage() {
  const params = useParams<{ id: string }>();
  const quoteId = params?.id ?? "";

  const { data: quote, isLoading } = useQuote(quoteId);
  const threadQuery = useThread(quote?.threadId ?? "");
  const profileQuery = useThreadRequirements(quote?.threadId ?? "");
  const thread = threadQuery.data;
  const profile = profileQuery.data;
  // Trace plays once, so wait until the customer's words have arrived (or failed to).
  const traceReady =
    !quote?.threadId ||
    ((threadQuery.isFetched || threadQuery.isError) && (profileQuery.isFetched || profileQuery.isError));

  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const active = React.useMemo<QuoteOption | null>(() => {
    if (!quote?.options?.length) return null;
    return (
      quote.options.find((o) => o.id === selectedId) ??
      headlineOption(quote) ??
      null
    );
  }, [quote, selectedId]);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6" aria-busy="true" aria-label="Loading quote">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <EmptyState
          icon={WarningCircle}
          title="Quote not found"
          description="This quote does not exist, or it was removed."
          action={
            <Button asChild>
              <Link href="/quotes">Back to quotes</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const status = quoteStatus(quote.status);
  const pricing = pricingStatus(quote.pricingStatus);
  const ref = quote.shortRef || formatShortRef(quote.id);
  const passedAll = quote.integrityChecks.every((c) => c.passed);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <Link
        href="/quotes"
        className="inline-flex min-h-11 items-center gap-2 text-[15px] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Quotes
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold">
              Quote <span className="font-mono text-2xl">{ref}</span>
            </h1>
            <Badge variant={status.variant}>{status.label}</Badge>
            <Badge variant={pricing.variant}>{pricing.label}</Badge>
          </div>
          <p className="mt-2 text-[15px] text-muted-foreground">
            Catalogue {quote.catalogueVersion}, engine {quote.calculationVersion}, {quote.market}, {quote.currency}, billed{" "}
            {quote.billingPeriod}. Calculated {formatDateTime(quote.createdAt)}.{" "}
            <Link href={`/threads/${quote.threadId}`} className="underline underline-offset-2 hover:text-foreground">
              Open thread
            </Link>
          </p>
          {pricing.note && <p className="mt-1 text-[15px] text-warning">{pricing.note}</p>}
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href={`/quotes/${quote.id}/document`} target="_blank">
              Print quote
            </Link>
          </Button>
          <Button asChild variant="outline">
            <a href={`/api/v1/quotes/${quote.id}/pdf${active ? `?option=${active.optionType}` : ""}`} download={`Quote24x7-${ref}.pdf`}>
              PDF
            </a>
          </Button>
        </div>
      </header>

      {/* Option chooser */}
      <div role="radiogroup" aria-label="Quote option" onKeyDown={(e) => rovingKeyDown(e, "radio")} className="grid gap-3 md:grid-cols-3">
        {quote.options.map((option) => {
          const selected = active?.id === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setSelectedId(option.id)}
              className={cn(
                "flex min-h-11 flex-col gap-2 rounded-xl border p-5 text-left transition-colors",
                selected ? "border-pine bg-surface ring-2 ring-pine" : "border-border bg-surface hover:border-border-strong"
              )}
            >
              <span className="flex items-center justify-between gap-2 text-[15px]">
                <span className={cn("font-semibold", selected && "text-pine")}>{optionTitle(option.optionType)}</span>
                {selected && <span className="text-[13px] text-pine">Selected</span>}
              </span>
              <span className="font-display text-xl font-semibold">{option.planName}</span>
              <span className="text-[15px] text-muted-foreground">{option.rankReason}</span>
              <span className="mt-1 font-display text-3xl font-semibold tabular-nums">
                {formatMoney(option.total, quote.currency)}
              </span>
            </button>
          );
        })}
      </div>
      {quote.optionCountNote && <p className="text-[15px] text-muted-foreground">{quote.optionCountNote}</p>}

      {active && (
        <>
          {!traceReady ? (
            <section aria-labelledby="trace-h" aria-busy="true" className="rounded-xl border border-border bg-surface px-6 py-4">
              <h2 id="trace-h" className="text-xl font-semibold">
                How this price was built
              </h2>
              <p className="mt-1 text-[15px] text-muted-foreground">Loading what the customer wrote.</p>
            </section>
          ) : (
          <QuoteTrace
            playKey={`${quote.id}:${active.id}`}
            coverage={active.coverage}
            fields={profile?.fields}
            thread={thread}
            total={active.total}
            currency={quote.currency}
            billingPeriod={quote.billingPeriod}
          />
          )}

          <Section id="lines-h" title="Line items" hint={`${active.lineItems.length} lines for ${active.planName}.`}>
            <div className="-m-6 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead numeric>Qty</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead numeric>Unit price</TableHead>
                    <TableHead numeric>Line total</TableHead>
                    <TableHead>Source</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {active.lineItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <span className="font-medium">{plainText(item.description)}</span>
                        {item.includedQuantity != null && (
                          <span className="block text-[13px] text-muted-foreground">
                            Base includes {item.includedQuantity} {item.unit}
                          </span>
                        )}
                      </TableCell>
                      <TableCell numeric>{item.quantity}</TableCell>
                      <TableCell className="text-muted-foreground">{item.unit}</TableCell>
                      <TableCell numeric>{formatMoney(item.unitPrice, quote.currency)}</TableCell>
                      <TableCell numeric className="font-semibold">
                        {formatMoney(item.lineTotal, quote.currency)}
                      </TableCell>
                      <TableCell className="font-mono text-[13px] text-muted-foreground">{item.sourceId}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={4} className="text-right text-muted-foreground">
                      Subtotal
                    </TableCell>
                    <TableCell numeric>{formatMoney(active.subtotal, quote.currency)}</TableCell>
                    <TableCell />
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={4} className="text-right text-muted-foreground">
                      Tax
                    </TableCell>
                    <TableCell numeric className="text-muted-foreground">
                      {active.taxTotal != null ? formatMoney(active.taxTotal, quote.currency) : "Not included"}
                    </TableCell>
                    <TableCell />
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={4} className="text-right font-semibold">
                      Total per {quote.billingPeriod}
                    </TableCell>
                    <TableCell numeric className="font-display text-lg font-semibold">
                      {formatMoney(active.total, quote.currency)}
                    </TableCell>
                    <TableCell />
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </Section>

          <Section id="cov-h" title="Coverage" hint="What the customer needs against what this option delivers.">
            <div className="-m-6 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead numeric>Needed</TableHead>
                    <TableHead numeric>In plan</TableHead>
                    <TableHead numeric>Add-ons</TableHead>
                    <TableHead numeric>Delivered</TableHead>
                    <TableHead>Result</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {active.coverage.map((row) => (
                    <TableRow key={row.unit}>
                      <TableCell className="font-medium">{row.label}</TableCell>
                      <TableCell numeric>{row.required}</TableCell>
                      <TableCell numeric className="text-muted-foreground">
                        {row.included}
                      </TableCell>
                      <TableCell numeric className="text-muted-foreground">
                        {row.viaAddOns}
                      </TableCell>
                      <TableCell numeric className="font-semibold">
                        {row.total}
                      </TableCell>
                      <TableCell>
                        <Badge variant={row.satisfied ? "success" : "danger"}>{row.satisfied ? "Covered" : "Short"}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {active.headroomNotes && active.headroomNotes.length > 0 && (
              <ul className="mt-8 space-y-1 text-[15px] text-muted-foreground">
                {active.headroomNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}

      <Section
        id="checks-h"
        title="Checks"
        hint={passedAll ? "Every check passed before the document was made." : "Some checks did not pass."}
      >
        <ul className="grid gap-3 md:grid-cols-2">
          {quote.integrityChecks.map((c) => (
            <li key={c.id} className="rounded-lg border border-border p-4">
              <p className="flex items-center gap-2 text-[15px] font-semibold">
                <Badge variant={c.passed ? "success" : "danger"}>{c.passed ? "Passed" : "Failed"}</Badge>
                {c.label}
              </p>
              <p className="mt-1 text-[15px] text-muted-foreground">{c.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="src-h"
        title="Sources"
        hint="Every price and plan claim traces to a document in the knowledge library."
      >
        {!quote.sourceCitations || quote.sourceCitations.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">
            Priced from the {quote.catalogueVersion} catalogue only. No customer rate cards were used.{" "}
            <Link href="/knowledge" className="underline underline-offset-2 hover:text-foreground">
              Open knowledge library
            </Link>
          </p>
        ) : (
          <div className="-m-6 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Claim</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>Where</TableHead>
                  <TableHead>Evidence</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quote.sourceCitations.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.field}</TableCell>
                    <TableCell>{c.selectedValue}</TableCell>
                    <TableCell>{c.documentName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {c.pageNumber ? `Page ${c.pageNumber}` : c.sectionTitle || "n/a"}
                    </TableCell>
                    <TableCell className="max-w-xs text-muted-foreground">“{c.evidenceQuote}”</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          c.verificationStatus === "verified"
                            ? "success"
                            : c.verificationStatus === "conflicting"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {c.verificationStatus === "verified"
                          ? "Verified"
                          : c.verificationStatus === "conflicting"
                            ? "Conflict"
                            : "Unverified"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Section>

      <div className="grid gap-6 md:grid-cols-2">
        <Section id="assume-h" title="Assumptions">
          {quote.assumptions.length === 0 ? (
            <p className="text-[15px] text-muted-foreground">None.</p>
          ) : (
            <ul className="list-disc space-y-2 pl-5 text-[15px]">
              {quote.assumptions.map((a, i) => (
                <li key={i}>{plainText(a)}</li>
              ))}
            </ul>
          )}
        </Section>
        <Section id="excl-h" title="Exclusions">
          {quote.exclusions.length === 0 ? (
            <p className="text-[15px] text-muted-foreground">None.</p>
          ) : (
            <ul className="list-disc space-y-2 pl-5 text-[15px]">
              {quote.exclusions.map((a, i) => (
                <li key={i}>{plainText(a)}</li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <details className="group rounded-xl border border-border bg-surface">
        <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-6 py-4 [&::-webkit-details-marker]:hidden">
          <span className="font-display text-xl font-semibold">Calculation steps</span>
          <span className="text-[15px] text-muted-foreground">
            {quote.calculationTrace.length} steps
            <span className="ml-3 text-pine group-open:hidden">Show</span>
            <span className="ml-3 hidden text-pine group-open:inline">Hide</span>
          </span>
        </summary>
        <div className="overflow-x-auto border-t border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Step</TableHead>
                <TableHead>Rule</TableHead>
                <TableHead>What happened</TableHead>
                <TableHead>Arithmetic</TableHead>
                <TableHead numeric>Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quote.calculationTrace.map((s, i) => (
                <TableRow key={`${i}-${s.step}`}>
                  <TableCell className="text-muted-foreground">{s.step}</TableCell>
                  <TableCell className="font-mono text-[13px] text-pine">{s.ruleId}</TableCell>
                  <TableCell>{plainText(s.description)}</TableCell>
                  <TableCell className="font-mono text-[13px] text-muted-foreground">{s.computation}</TableCell>
                  <TableCell numeric>{s.resultMinor != null ? formatMoney(s.resultMinor, quote.currency) : "n/a"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </details>
    </div>
  );
}
