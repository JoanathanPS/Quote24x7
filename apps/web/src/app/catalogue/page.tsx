"use client";

import * as React from "react";
import { rovingKeyDown } from "@/lib/roving";
import { MagnifyingGlass, Books } from "@phosphor-icons/react";

import { useCatalogues } from "@/hooks/use-api";
import { formatMoney } from "@/server/pricing/money";
import { cn } from "@/lib/utils";
import type { AddOnPack, Plan, UnitKind } from "@/types/domain";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/data-table";

const UNIT_LABEL: Partial<Record<UnitKind, string>> = {
  basic_monitor: "Basic monitor",
  advanced_monitor: "Advanced monitor",
  host_monitor: "Server",
  network_component: "Network device",
  rum_pageview: "RUM page view",
  applog_gb: "Log volume (GB)",
  synthetic_run: "Synthetic run",
};
const unitLabel = (u: UnitKind) => UNIT_LABEL[u] ?? u;

type TabId = "plans" | "addons";

function SearchBox({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative w-full sm:w-80">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <MagnifyingGlass aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        className="h-11 w-full rounded-md border border-control bg-surface pl-9 pr-3 text-[15px] placeholder:text-subtle-foreground"
      />
    </div>
  );
}

export default function CataloguePage() {
  const { data: catalogues, isLoading, error, refetch } = useCatalogues();
  const catalogue = catalogues?.[0];

  const [tab, setTab] = React.useState<TabId>("plans");
  const [planSearch, setPlanSearch] = React.useState("");
  const [addOnSearch, setAddOnSearch] = React.useState("");

  const plans = React.useMemo(() => {
    const q = planSearch.trim().toLowerCase();
    const all = catalogue?.plans ?? [];
    if (!q) return all;
    return all.filter((p) => [p.name, p.summary, ...p.capabilities].some((s) => s.toLowerCase().includes(q)));
  }, [catalogue?.plans, planSearch]);

  const addOns = React.useMemo(() => {
    const q = addOnSearch.trim().toLowerCase();
    const all = catalogue?.addOns ?? [];
    if (!q) return all;
    return all.filter((a) => [a.name, a.unit, unitLabel(a.unit)].some((s) => s.toLowerCase().includes(q)));
  }, [catalogue?.addOns, addOnSearch]);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6" aria-busy="true" aria-label="Loading catalogue">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !catalogue) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <EmptyState
          icon={Books}
          title="Could not load the catalogue"
          description="The price list did not respond. Try again."
          action={
            <Button variant="outline" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  const entitlement = (plan: Plan, unit: UnitKind) => plan.entitlements.find((e) => e.unit === unit)?.included ?? 0;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <header>
        <h1 className="text-3xl font-semibold">Catalogue</h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {catalogue.plans.length} plans and {catalogue.addOns.length} add-on packs, version {catalogue.version}. Every quote
          price comes from this list.
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" onKeyDown={(e) => rovingKeyDown(e, "tab")} aria-label="Catalogue sections" className="flex gap-1">
          {(
            [
              ["plans", `Plans ${catalogue.plans.length}`],
              ["addons", `Add-ons ${catalogue.addOns.length}`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              className={cn(
                "min-h-11 rounded-md px-4 text-[15px] transition-colors",
                tab === id ? "bg-foreground font-semibold text-background" : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "plans" ? (
          <SearchBox id="plan-search" label="Search plans" value={planSearch} onChange={setPlanSearch} />
        ) : (
          <SearchBox id="addon-search" label="Search add-ons" value={addOnSearch} onChange={setAddOnSearch} />
        )}
      </div>

      {tab === "plans" && (
        <div role="tabpanel" id="panel-plans" aria-labelledby="tab-plans" tabIndex={0} className="space-y-4">
          {plans.length === 0 && (
            <p className="rounded-xl border border-dashed border-border-strong p-6 text-[15px] text-muted-foreground">No plans match that search.</p>
          )}
          {plans.map((plan) => (
            <article key={plan.id} className="rounded-xl border border-border bg-surface">
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-6 py-4">
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold">{plan.name}</h2>
                  <p className="mt-1 max-w-2xl text-[15px] text-muted-foreground">{plan.summary}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-3xl font-semibold tabular-nums">{formatMoney(plan.basePrice, catalogue.currency)}</p>
                  <p className="text-[13px] text-muted-foreground">billed {plan.billingPeriod}</p>
                </div>
              </header>
              <div className="space-y-5 p-6">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
                  {(
                    [
                      ["Basic monitors", entitlement(plan, "basic_monitor")],
                      ["Advanced monitors", entitlement(plan, "advanced_monitor")],
                      ["Servers", entitlement(plan, "host_monitor")],
                      ["Network devices", entitlement(plan, "network_component")],
                      ["RUM page views", entitlement(plan, "rum_pageview")],
                      ["Log GB", entitlement(plan, "applog_gb")],
                    ] as const
                  ).map(([label, n]) => (
                    <div key={label}>
                      <dt className="text-[13px] text-muted-foreground">{label}</dt>
                      <dd className="font-display text-2xl font-semibold tabular-nums">{n.toLocaleString("en-IN")}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-[15px] text-muted-foreground">
                  Polls every {plan.pollingFrequency}.{" "}
                  {plan.monitoringLocations ? `${plan.monitoringLocations} locations.` : "Global locations."}{" "}
                  {plan.allowedAddOnIds.length === 0 ? "No add-ons." : `${plan.allowedAddOnIds.length} compatible add-on packs.`}
                </p>
                {plan.capabilities.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {plan.capabilities.map((c, i) => (
                      <li key={i} className="rounded-sm bg-muted px-2 py-1 text-[13px] text-muted-foreground">
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === "addons" && (
        <div role="tabpanel" id="panel-addons" aria-labelledby="tab-addons" tabIndex={0} className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Add-on</TableHead>
                  <TableHead>Measures</TableHead>
                  <TableHead numeric>Pack size</TableHead>
                  <TableHead numeric>Price</TableHead>
                  <TableHead>Applies to</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {addOns.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-muted-foreground">
                      No add-ons match that search.
                    </TableCell>
                  </TableRow>
                )}
                {addOns.map((addOn: AddOnPack) => {
                  const grid = Object.values(catalogue.planAddOnPrices ?? {})
                    .map((p) => p[addOn.id])
                    .filter((p): p is number => p !== undefined);
                  const lo = grid.length ? Math.min(...grid) : null;
                  const hi = grid.length ? Math.max(...grid) : null;
                  return (
                    <TableRow key={addOn.id}>
                      <TableCell>
                        <span className="font-medium">{addOn.name}</span>
                        <span className="block font-mono text-[13px] text-muted-foreground">{addOn.id}</span>
                      </TableCell>
                      <TableCell>{unitLabel(addOn.unit)}</TableCell>
                      <TableCell numeric>{addOn.packSize.toLocaleString("en-IN")}</TableCell>
                      <TableCell numeric>
                        {addOn.packPrice !== null ? (
                          <span className="font-semibold">
                            {formatMoney(addOn.packPrice, catalogue.currency)}
                            <span className="font-normal text-muted-foreground"> per {addOn.billingPeriod}</span>
                          </span>
                        ) : lo !== null && hi !== null ? (
                          <span className="font-semibold">
                            {lo === hi ? formatMoney(lo, catalogue.currency) : `${formatMoney(lo, catalogue.currency)} to ${formatMoney(hi, catalogue.currency)}`}
                            <span className="block text-[13px] font-normal text-muted-foreground">per year, varies by plan</span>
                          </span>
                        ) : (
                          <Badge variant="neutral">Ask sales</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {addOn.appliesToPlanIds.length === 0 ? (
                          <span className="text-muted-foreground">All compatible plans</span>
                        ) : (
                          <span className="text-muted-foreground">{addOn.appliesToPlanIds.map((p) => p.replace("plan_", "")).join(", ")}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
