"use client";

import * as React from "react";
import { CaretDown } from "@phosphor-icons/react";

import { cn, plainText } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmailBody } from "@/components/email-body";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/data-table";

/** "multi_turn_correction" to "Multi turn correction". */
export function categoryLabel(category: string) {
  const words = category.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export interface BenchmarkCaseItem {
  id: string;
  category: string;
  subject: string;
  description: string;
  testedContent: string;
  turnsCount: number;
  attachments: Array<{ filename: string; url: string; available: boolean }>;
  expected: { action: string; quantities: Record<string, number> };
  got: {
    action: string;
    quantities: Record<string, number>;
    exactMatch: boolean;
    actionCorrect: boolean;
    actionStrict: boolean;
    hallucinations: string[];
    perUnit: Record<string, { expected: number; got: number; ok: boolean }> | null;
  };
  replyEmail?: { subject: string; bodyText: string; type: "quote" | "clarification" | "review" } | null;
  pricingDetails?: {
    status: "quoted" | "awaiting_clarification" | "enterprise_review";
    recommendedPlan: string;
    optionType: string;
    totalFormatted: string;
    currency: string;
    billingPeriod: string;
    comparisonLine: string | null;
    pdfUrl?: string | null;
    lineItems: Array<{ description: string; quantity: number; unitPriceFormatted: string; lineTotalFormatted: string; covers: string }>;
    coverage: Array<{ unit: string; label: string; required: number; included: number; additional: number; totalCovered: number; isSufficient: boolean }>;
    alternativeOptions: Array<{ planName: string; optionType: string; totalFormatted: string }>;
  } | null;
}

function Block({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[15px] font-semibold">{title}</h3>
        {aside}
      </div>
      {children}
    </div>
  );
}

function Qty({ unit, qty, ok }: { unit: string; qty: number; ok?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-[13px]",
        ok === undefined ? "border-border bg-muted" : ok ? "border-success bg-success-soft text-success-soft-foreground" : "border-danger bg-danger-soft text-danger-soft-foreground"
      )}
    >
      {unit} <strong className="tabular-nums">{qty}</strong>
      {ok !== undefined && <span>{ok ? "matches" : "differs"}</span>}
    </span>
  );
}

export function CaseRow({ c, open, onToggle }: { c: BenchmarkCaseItem; open: boolean; onToggle: () => void }) {
  const [copied, setCopied] = React.useState(false);
  const [pdfOpen, setPdfOpen] = React.useState(false);
  const exact = c.got.exactMatch && c.got.actionCorrect;
  const actionOnly = c.got.actionCorrect && !c.got.exactMatch;
  const pd = c.pricingDetails;
  const panelId = `case-${c.id}`;

  return (
    <li className="rounded-xl border border-border bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-3 text-left"
      >
        <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-[13px] text-muted-foreground">{c.id}</span>
          <span className="truncate text-[15px] font-medium">{c.subject}</span>
          <span className="text-[13px] text-muted-foreground">
            {categoryLabel(c.category)}
            {c.turnsCount > 1 ? `, ${c.turnsCount} turns` : ""}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <Badge variant={exact ? "success" : actionOnly ? "info" : "warning"}>
            {exact ? "Exact match" : actionOnly ? "Action match" : "Action differs"}
          </Badge>
          <CaretDown aria-hidden="true" className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        </span>
      </button>

      {open && (
        <div id={panelId} className="space-y-6 border-t border-border px-5 py-5">
          <Block title="What the customer wrote">
            <p className="whitespace-pre-wrap rounded-lg bg-muted p-4 text-[15px] leading-relaxed">{c.testedContent}</p>
            {c.attachments.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {c.attachments.map((a) => (
                  <li key={a.filename}>
                    {a.available ? (
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center rounded-md border border-control px-3 text-[15px] text-pine hover:bg-muted"
                      >
                        {a.filename}
                      </a>
                    ) : (
                      <span className="inline-flex min-h-11 items-center rounded-md border border-border px-3 text-[15px] text-muted-foreground">
                        {a.filename} (not available)
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Block>

          <div className="grid gap-6 md:grid-cols-2">
            <Block title="Expected">
              <div className="flex flex-wrap gap-2">
                <Badge variant="neutral">Action: {c.expected.action}</Badge>
                {Object.entries(c.expected.quantities).length > 0 ? (
                  Object.entries(c.expected.quantities).map(([u, q]) => <Qty key={u} unit={u} qty={q} />)
                ) : (
                  <span className="text-[15px] text-muted-foreground">No quantities stated.</span>
                )}
              </div>
            </Block>
            <Block title="What the engine read">
              <div className="flex flex-wrap gap-2">
                <Badge variant={c.got.actionCorrect ? "success" : "danger"}>Action: {c.got.action}</Badge>
                {Object.entries(c.got.quantities).length > 0 ? (
                  Object.entries(c.got.quantities).map(([u, q]) => <Qty key={u} unit={u} qty={q} ok={c.expected.quantities[u] === q} />)
                ) : (
                  <span className="text-[15px] text-muted-foreground">No quantities read.</span>
                )}
                {c.got.hallucinations?.length > 0 && <Badge variant="danger">Invented: {c.got.hallucinations.join(", ")}</Badge>}
              </div>
            </Block>
          </div>

          {c.replyEmail && (
            <Block
              title="Reply it wrote"
              aside={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void navigator.clipboard.writeText(c.replyEmail?.bodyText ?? "");
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? "Copied" : "Copy reply"}
                </Button>
              }
            >
              <div className="overflow-hidden rounded-lg border border-border">
                <p className="border-b border-border bg-muted px-4 py-2 text-[13px] text-muted-foreground">Subject: {c.replyEmail.subject}</p>
                <div tabIndex={0} role="region" aria-label="Email text" className="max-h-96 overflow-y-auto p-4 text-[15px]">
                  <EmailBody text={c.replyEmail.bodyText} />
                </div>
              </div>
            </Block>
          )}

          {pd && (
            <Block
              title="How it was priced"
              aside={
                <Badge variant={pd.status === "quoted" ? "success" : pd.status === "awaiting_clarification" ? "neutral" : "warning"}>
                  {pd.status === "quoted" ? "Quoted" : pd.status === "awaiting_clarification" ? "Asked for detail" : "Sent to review"}
                </Badge>
              }
            >
              {pd.status === "quoted" ? (
                <div className="space-y-4">
                  <p className="text-[15px]">
                    <span className="font-semibold">{pd.recommendedPlan}</span>, billed {pd.billingPeriod} in {pd.currency}:{" "}
                    <span className="font-display text-2xl font-semibold tabular-nums">{pd.totalFormatted}</span>
                  </p>
                  {pd.comparisonLine && <p className="text-[15px] text-muted-foreground">{pd.comparisonLine}</p>}
                  {pd.lineItems.length > 0 && (
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Item</TableHead>
                            <TableHead numeric>Qty</TableHead>
                            <TableHead>Covers</TableHead>
                            <TableHead numeric>Rate</TableHead>
                            <TableHead numeric>Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pd.lineItems.map((li, i) => (
                            <TableRow key={i}>
                              <TableCell>{plainText(li.description)}</TableCell>
                              <TableCell numeric>{li.quantity}</TableCell>
                              <TableCell className="text-muted-foreground">{li.covers}</TableCell>
                              <TableCell numeric>{li.unitPriceFormatted}</TableCell>
                              <TableCell numeric className="font-semibold">
                                {li.lineTotalFormatted}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                  {pd.coverage.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {pd.coverage.map((cv) => (
                        <li
                          key={cv.unit}
                          className={cn(
                            "rounded-sm border px-2 py-1 text-[13px]",
                            cv.isSufficient ? "border-success bg-success-soft text-success-soft-foreground" : "border-danger bg-danger-soft text-danger-soft-foreground"
                          )}
                        >
                          {cv.label}: {cv.totalCovered} covered{cv.required > 0 ? `, ${cv.required} needed` : ""}
                        </li>
                      ))}
                    </ul>
                  )}
                  {pd.pdfUrl && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" aria-expanded={pdfOpen} onClick={() => setPdfOpen((v) => !v)}>
                          {pdfOpen ? "Hide PDF" : "Preview PDF"}
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <a href={pd.pdfUrl} target="_blank" rel="noreferrer">
                            Open PDF
                          </a>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <a href={pd.pdfUrl} download={`Quote24x7-${c.id}.pdf`}>
                            Download
                          </a>
                        </Button>
                      </div>
                      {pdfOpen && <iframe src={pd.pdfUrl} title={`Quote PDF for ${c.id}`} className="h-[520px] w-full rounded-lg border border-border" />}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[15px] text-muted-foreground">{pd.comparisonLine}</p>
              )}
            </Block>
          )}
        </div>
      )}
    </li>
  );
}
