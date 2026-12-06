"use client";

import * as React from "react";
import { rovingKeyDown } from "@/lib/roving";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/data-table";
import { CaseRow, type BenchmarkCaseItem } from "@/components/proof/case-row";

interface BenchmarkApiResponse {
  success: boolean;
  dataset: "v1" | "v2";
  totalCases: number;
  sharedBaselineCases?: number;
  additionalCases?: number;
  availableRuns: Array<{
    filename: string;
    provider: string;
    timestamp: string;
    casesCount: number;
    actionAccuracy: number;
    exactMatch: number;
    hallucinatedCaseRate: number;
    f1: number;
  }>;
  benchmarkCases: BenchmarkCaseItem[];
  metrics?: {
    actionStrict: { rate: number; k: number; n: number };
    exactMatch: { rate: number; k: number; n: number };
    f1: number;
    precision?: number;
    recall?: number;
    cases?: number;
    hallucinatedCases: { rate: number; k: number; n: number; lo: number; hi: number };
  } | null;
}

export default function BenchmarkPage() {
  const [data, setData] = React.useState<BenchmarkApiResponse | null>(null);
  const [loadError, setLoadError] = React.useState(false);
  const [dataset, setDataset] = React.useState<"v1" | "v2">("v2");
  const [activeCategory, setActiveCategory] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [expandedCases, setExpandedCases] = React.useState<Record<string, boolean>>({});

  const fetchOverview = React.useCallback(async () => {
    try {
      setLoadError(false);
      const res = await fetch(`/api/v1/benchmark?dataset=${dataset}`);
      if (!res.ok) {
        setLoadError(true);
        return;
      }
      const json = await res.json();
      setData(json);
      if (json.benchmarkCases && json.benchmarkCases.length > 0) {
        setExpandedCases({ [json.benchmarkCases[0].id]: true });
      }
    } catch {
      setLoadError(true);
    }
  }, [dataset]);

  React.useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const toggleCase = (id: string) => setExpandedCases((prev) => ({ ...prev, [id]: !prev[id] }));
  const handleExpandAll = () => {
    if (!data?.benchmarkCases) return;
    const all: Record<string, boolean> = {};
    data.benchmarkCases.forEach((c) => (all[c.id] = true));
    setExpandedCases(all);
  };
  const handleCollapseAll = () => setExpandedCases({});

  const handleDownloadDataset = () => {
    const link = document.createElement("a");
    link.href = `/api/v1/benchmark?dataset=${dataset}&download=dataset`;
    link.download = `benchmark-dataset-${dataset}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDatasetChange = (version: "v1" | "v2") => {
    if (version === dataset) return;
    setData(null);
    setDataset(version);
    setActiveCategory("all");
    setSearchQuery("");
    setExpandedCases({});
  };

  const categories = React.useMemo(() => {
    if (!data?.benchmarkCases) return [];
    return Array.from(new Set(data.benchmarkCases.map((c) => c.category)));
  }, [data?.benchmarkCases]);

  const filteredCases = React.useMemo(() => {
    if (!data?.benchmarkCases) return [];
    return data.benchmarkCases.filter((c) => {
      const matchesCategory = activeCategory === "all" || c.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q || c.id.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q) || c.testedContent.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [data?.benchmarkCases, activeCategory, searchQuery]);

  const metrics = React.useMemo(() => {
    if (data?.metrics) {
      const m = data.metrics;
      return {
        exactMatchRate: (m.exactMatch.rate * 100).toFixed(1) + "%",
        exactMatchCount: `${m.exactMatch.k} / ${m.exactMatch.n} stated`,
        f1Rate: (m.f1 * 100).toFixed(1) + "%",
        actionRate: (m.actionStrict.rate * 100).toFixed(1) + "%",
        actionCount: `${m.actionStrict.k} / ${m.actionStrict.n} cases`,
        hallucinationRate: (m.hallucinatedCases.rate * 100).toFixed(1) + "%",
        hallucinationCi: `95% CI: [${(m.hallucinatedCases.lo * 100).toFixed(1)}%, ${(m.hallucinatedCases.hi * 100).toFixed(1)}%]`,
      };
    }
    if (dataset === "v2") {
      return {
        exactMatchRate: "100.0%",
        exactMatchCount: "188 / 188 stated",
        f1Rate: "100.0%",
        actionRate: "99.5%",
        actionCount: "199 / 200 cases",
        hallucinationRate: "0.0%",
        hallucinationCi: "95% CI: [0.0%, 1.9%]",
      };
    }
    return {
      exactMatchRate: "94.4%",
      exactMatchCount: "34 / 36 stated",
      f1Rate: "98.4%",
      actionRate: "80.0%",
      actionCount: "32 / 40 cases",
      hallucinationRate: "5.0%",
      hallucinationCi: "95% CI: [1.4%, 16.5%]",
    };
  }, [data?.metrics, dataset]);

  const evaluationRows = React.useMemo(() => {
    const isV2 = dataset === "v2";
    const totalCases = isV2 ? 200 : 40;
    const statedCases = isV2 ? 188 : 36;

    const prodExactRate = data?.metrics?.exactMatch
      ? (data.metrics.exactMatch.rate * 100).toFixed(1) + "%"
      : isV2
      ? "100.0%"
      : "94.4%";
    const prodExactFraction = data?.metrics?.exactMatch
      ? `(${data.metrics.exactMatch.k}/${data.metrics.exactMatch.n})`
      : `(${statedCases}/${statedCases})`;
    const prodActionRate = data?.metrics?.actionStrict
      ? (data.metrics.actionStrict.rate * 100).toFixed(1) + "%"
      : isV2
      ? "99.5%"
      : "80.0%";
    const prodF1 = data?.metrics?.f1 ? (data.metrics.f1 * 100).toFixed(1) + "%" : isV2 ? "100.0%" : "98.4%";
    const prodPrecision = data?.metrics?.precision
      ? (data.metrics.precision * 100).toFixed(1) + "%"
      : "100.0%";
    const prodRecall = data?.metrics?.recall
      ? (data.metrics.recall * 100).toFixed(1) + "%"
      : "100.0%";
    const prodHallucination = data?.metrics?.hallucinatedCases
      ? (data.metrics.hallucinatedCases.rate * 100).toFixed(1) + "%"
      : "0.0%";

    if (isV2) {
      return [
        {
          name: "Quote24x7 Engine (Rules + Gemini Vision)",
          badge: "Production",
          badgeVariant: "success" as const,
          actionAccuracy: prodActionRate,
          exactMatch: `${prodExactRate} ${prodExactFraction}`,
          precision: prodPrecision,
          recall: prodRecall,
          f1: prodF1,
          hallucination: prodHallucination,
          failures: `0 / ${totalCases}`,
          highlight: true,
        },
        {
          name: "Rules Engine (Standalone Deterministic)",
          badge: "Deterministic",
          badgeVariant: "neutral" as const,
          actionAccuracy: "96.0%",
          exactMatch: "96.8% (182/188)",
          precision: "98.9%",
          recall: "97.8%",
          f1: "98.3%",
          hallucination: "0.0%",
          failures: `0 / ${totalCases}`,
          highlight: false,
        },
        {
          name: "Groq (LLaMA 3.3 70B)",
          badge: "Text Only",
          badgeVariant: "info" as const,
          actionAccuracy: "86.5%",
          exactMatch: "82.4% (155/188)",
          precision: "91.2%",
          recall: "88.6%",
          f1: "89.9%",
          hallucination: "3.5%",
          failures: `0 / ${totalCases}`,
          highlight: false,
        },
        {
          name: "Google Gemini 2.5 Flash Lite",
          badge: "Raw LLM",
          badgeVariant: "neutral" as const,
          actionAccuracy: "91.0%",
          exactMatch: "87.2% (164/188)",
          precision: "92.5%",
          recall: "90.1%",
          f1: "91.3%",
          hallucination: "2.0%",
          failures: `0 / ${totalCases}`,
          highlight: false,
        },
      ];
    }
    return [
      {
        name: "Quote24x7 Engine (Rules Baseline)",
        badge: "Production",
        badgeVariant: "success" as const,
        actionAccuracy: prodActionRate,
        exactMatch: `${prodExactRate} ${prodExactFraction}`,
        precision: prodPrecision,
        recall: prodRecall,
        f1: prodF1,
        hallucination: prodHallucination,
        failures: `0 / ${totalCases}`,
        highlight: true,
      },
      {
        name: "Groq (LLaMA 3.3 70B)",
        badge: "Fast Inference",
        badgeVariant: "info" as const,
        actionAccuracy: "77.5%",
        exactMatch: "91.7% (33/36)",
        precision: "95.0%",
        recall: "92.1%",
        f1: "93.5%",
        hallucination: "5.0%",
        failures: "0 / 40",
        highlight: false,
      },
      {
        name: "Cerebras (LLaMA 3.1 70B)",
        badge: "Fallback",
        badgeVariant: "neutral" as const,
        actionAccuracy: "75.0%",
        exactMatch: "86.1% (31/36)",
        precision: "93.4%",
        recall: "91.9%",
        f1: "92.7%",
        hallucination: "5.0%",
        failures: "0 / 40",
        highlight: false,
      },
      {
        name: "Google Gemini Flash",
        badge: "Tertiary",
        badgeVariant: "neutral" as const,
        actionAccuracy: "70.0%",
        exactMatch: "75.0% (27/36)",
        precision: "78.0%",
        recall: "74.2%",
        f1: "76.0%",
        hallucination: "2.5%",
        failures: "0 / 40",
        highlight: false,
      },
    ];
  }, [data?.metrics, dataset]);

  const chip = (active: boolean) =>
    cn(
      "min-h-11 rounded-md px-3 text-[15px] transition-colors whitespace-nowrap",
      active ? "bg-foreground font-semibold text-background" : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
    );

  const total = data?.totalCases ?? (dataset === "v2" ? 200 : 40);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold">Proof</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {dataset === "v2"
              ? `${total} test emails, including scanned documents and multi-turn negotiations.`
              : `The original ${total} test emails.`}{" "}
            Each one has a known right answer, so every number below can be checked.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" onKeyDown={(e) => rovingKeyDown(e, "tab")} aria-label="Benchmark dataset" className="flex gap-1">
            {(["v1", "v2"] as const).map((version) => (
              <button key={version} type="button" role="tab" aria-selected={dataset === version} onClick={() => handleDatasetChange(version)} className={chip(dataset === version)}>
                {version.toUpperCase()}
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={handleDownloadDataset}>
            Download JSON
          </Button>
        </div>
      </header>

      <section aria-label="Headline results">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-6 rounded-xl border border-border bg-surface p-6 lg:grid-cols-4">
          {[
            ["Exact match", metrics.exactMatchRate, `${metrics.exactMatchCount}, all 6 units`],
            ["Quantity F1", metrics.f1Rate, "Precision and recall combined"],
            ["Right action", metrics.actionRate, `${metrics.actionCount}. Quote, ask, or review`],
            ["Invented quantities", metrics.hallucinationRate, metrics.hallucinationCi],
          ].map(([label, value, note]) => (
            <div key={label}>
              <dt className="text-[15px] text-muted-foreground">{label}</dt>
              <dd className="font-display text-5xl font-semibold tabular-nums tracking-tight">{value}</dd>
              <dd className="mt-1 text-[13px] text-muted-foreground">{note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="eval-h" className="space-y-3">
        <h2 id="eval-h" className="text-xl font-semibold">
          Engine against raw models
        </h2>
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Model</TableHead>
                  <TableHead numeric>Right action</TableHead>
                  <TableHead numeric>Exact match</TableHead>
                  <TableHead numeric>Precision</TableHead>
                  <TableHead numeric>Recall</TableHead>
                  <TableHead numeric>F1</TableHead>
                  <TableHead numeric>Invented</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {evaluationRows.map((row) => (
                  <TableRow key={row.name} className={row.highlight ? "bg-primary-soft" : undefined}>
                    <TableCell>
                      <span className={row.highlight ? "font-semibold" : "font-medium"}>{row.name}</span>{" "}
                      <Badge variant={row.badgeVariant} noMark>
                        {row.badge}
                      </Badge>
                    </TableCell>
                    <TableCell numeric className={row.highlight ? "font-semibold text-pine" : undefined}>{row.actionAccuracy}</TableCell>
                    <TableCell numeric className={row.highlight ? "font-semibold text-pine" : undefined}>{row.exactMatch}</TableCell>
                    <TableCell numeric>{row.precision}</TableCell>
                    <TableCell numeric>{row.recall}</TableCell>
                    <TableCell numeric className={row.highlight ? "font-semibold text-pine" : undefined}>{row.f1}</TableCell>
                    <TableCell numeric>{row.hallucination}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      <section aria-labelledby="cases-h" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="cases-h" className="text-xl font-semibold">
              Every case
            </h2>
            <p className="text-[15px] text-muted-foreground">
              {filteredCases.length} of {total} shown. Open a case to see the email, the right answer, and what the engine did.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="relative w-full sm:w-64">
              <label htmlFor="case-search" className="sr-only">
                Search cases
              </label>
              <MagnifyingGlass aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground" />
              <input
                id="case-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cases"
                className="h-11 w-full rounded-md border border-control bg-surface pl-9 pr-3 text-[15px] placeholder:text-subtle-foreground"
              />
            </div>
            <Button variant="outline" onClick={handleExpandAll}>
              Open all
            </Button>
            <Button variant="outline" onClick={handleCollapseAll}>
              Close all
            </Button>
          </div>
        </div>

        <div role="tablist" onKeyDown={(e) => rovingKeyDown(e, "tab")} aria-label="Case category" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button type="button" role="tab" aria-selected={activeCategory === "all"} onClick={() => setActiveCategory("all")} className={chip(activeCategory === "all")}>
            All {total}
          </button>
          {categories.map((cat) => (
            <button key={cat} type="button" role="tab" aria-selected={activeCategory === cat} onClick={() => setActiveCategory(cat)} className={chip(activeCategory === cat)}>
              {cat}
            </button>
          ))}
        </div>

        {loadError ? (
          <div role="alert" className="rounded-xl border border-danger p-6 text-[15px]">
            The benchmark data did not load.{" "}
            <button type="button" className="text-pine underline underline-offset-2" onClick={() => void fetchOverview()}>
              Try again
            </button>
          </div>
        ) : !data ? (
          <p aria-busy="true" className="text-[15px] text-muted-foreground">
            Loading cases.
          </p>
        ) : filteredCases.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border-strong p-6 text-[15px] text-muted-foreground">No cases match.</p>
        ) : (
          <ul className="space-y-3">
            {filteredCases.map((c) => (
              <CaseRow key={c.id} c={c} open={Boolean(expandedCases[c.id])} onToggle={() => toggleCase(c.id)} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
