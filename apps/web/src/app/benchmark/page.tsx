"use client";

import * as React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/data-table";
import { CaseRow, categoryLabel, type BenchmarkCaseItem } from "@/components/proof/case-row";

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

const PROVIDER_NAMES: Record<string, string> = {
  rules: "Rules engine",
  groq: "Groq",
  cerebras: "Cerebras",
  gemini: "Gemini",
};

function providerName(provider: string) {
  return PROVIDER_NAMES[provider.toLowerCase()] ?? provider;
}

function pct(rate: number) {
  return `${(rate * 100).toFixed(1)}%`;
}

function formatRunDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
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
    return null;
  }, [data?.metrics]);

  const runs = React.useMemo(
    () => [...(data?.availableRuns ?? [])].sort((x, y) => y.timestamp.localeCompare(x.timestamp)),
    [data?.availableRuns]
  );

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
          <div role="group" aria-label="Benchmark dataset" className="flex gap-1">
            {(["v1", "v2"] as const).map((version) => (
              <button key={version} type="button" aria-pressed={dataset === version} onClick={() => handleDatasetChange(version)} className={chip(dataset === version)}>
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
            ["Exact match", metrics?.exactMatchRate, metrics && `${metrics.exactMatchCount}, all 6 units`],
            ["Quantity F1", metrics?.f1Rate, "Precision and recall combined"],
            ["Right action", metrics?.actionRate, metrics && `${metrics.actionCount}. Quote, ask, or review`],
            ["Invented quantities", metrics?.hallucinationRate, metrics?.hallucinationCi],
          ].map(([label, value, note]) => (
            <div key={label} aria-busy={!metrics}>
              <dt className="text-[15px] text-muted-foreground">{label}</dt>
              <dd className="font-display text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">
                {value ?? <span className="text-subtle-foreground">{loadError ? "Not loaded" : "Loading"}</span>}
              </dd>
              {metrics && <dd className="mt-1 text-[13px] text-muted-foreground">{note}</dd>}
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="eval-h" className="space-y-3">
        <div>
          <h2 id="eval-h" className="text-xl font-semibold">
            Recorded runs
          </h2>
          <p className="mt-1 max-w-2xl text-[15px] text-muted-foreground">
            Every run the benchmark script saved for this dataset. Nothing in this table is typed in by hand.
          </p>
        </div>
        {!data ? (
          <p aria-busy={!loadError} className="text-[15px] text-muted-foreground">
            {loadError ? "Could not load runs." : "Loading runs."}
          </p>
        ) : runs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border-strong p-6 text-[15px] text-muted-foreground">
            No runs saved for this dataset yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Engine</TableHead>
                    <TableHead>Run on</TableHead>
                    <TableHead numeric>Cases</TableHead>
                    <TableHead numeric>Right action</TableHead>
                    <TableHead numeric>Exact match</TableHead>
                    <TableHead numeric>F1</TableHead>
                    <TableHead numeric>Invented</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {runs.map((run, i) => (
                    <TableRow key={run.filename} className={i === 0 ? "bg-primary-soft" : undefined}>
                      <TableCell>
                        <span className={i === 0 ? "font-semibold" : "font-medium"}>{providerName(run.provider)}</span>
                        {i === 0 && (
                          <>
                            {" "}
                            <Badge variant="success" noMark>
                              Latest
                            </Badge>
                          </>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{formatRunDate(run.timestamp)}</TableCell>
                      <TableCell numeric>{run.casesCount}</TableCell>
                      <TableCell numeric>{pct(run.actionAccuracy)}</TableCell>
                      <TableCell numeric>{pct(run.exactMatch)}</TableCell>
                      <TableCell numeric>{pct(run.f1)}</TableCell>
                      <TableCell numeric>{pct(run.hallucinatedCaseRate)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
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

        <div role="group" aria-label="Case category" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button type="button" aria-pressed={activeCategory === "all"} onClick={() => setActiveCategory("all")} className={chip(activeCategory === "all")}>
            All {total}
          </button>
          {categories.map((cat) => (
            <button key={cat} type="button" aria-pressed={activeCategory === cat} onClick={() => setActiveCategory(cat)} className={chip(activeCategory === cat)}>
              {categoryLabel(cat)}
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
