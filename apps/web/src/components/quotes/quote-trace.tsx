"use client";

import * as React from "react";
import { animate, motion, useReducedMotion } from "motion/react";

import { formatMoney } from "@/server/pricing/money";
import type { CoverageRow, CurrencyCode, EmailThread } from "@/types/domain";
import type { RequirementField } from "@/types/domain";

/** Coverage unit to the extraction keys that may carry the customer's own words. */
const UNIT_FIELD_KEYS: Record<string, string[]> = {
  host_monitor: ["servers", "host_count"],
  basic_monitor: ["basic_monitors"],
  advanced_monitor: ["advanced_monitors", "synthetic_monitors_count"],
  network_component: ["network_devices", "network_device_count"],
  rum_pageview: ["rum_pageviews", "rum_pageviews_monthly"],
  applog_gb: ["applogs_volume", "applogs_gb_monthly"],
};

function evidenceFor(unit: string, fields: RequirementField[] | undefined): string | null {
  const keys = UNIT_FIELD_KEYS[unit] ?? [];
  const f = fields?.find((x) => keys.includes(x.key) && x.evidence);
  return f?.evidence ?? null;
}

function CountUp({ value, currency, play }: { value: number; currency: CurrencyCode; play: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce || !play) {
      el.textContent = formatMoney(value, currency);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      delay: 0.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = formatMoney(Math.round(v), currency);
      },
    });
    return () => controls.stop();
  }, [value, currency, reduce, play]);

  return <span ref={ref}>{formatMoney(value, currency)}</span>;
}

interface QuoteTraceProps {
  /** Changes when a different option is chosen, so the sequence plays again. */
  playKey: string;
  coverage: CoverageRow[];
  fields: RequirementField[] | undefined;
  thread: EmailThread | undefined;
  total: number;
  currency: CurrencyCode;
  billingPeriod: string;
}

/**
 * The one signature moment. Each requirement the customer wrote is underlined in
 * lime, then the quantity we priced for it settles in beside it, then the total
 * counts up. Under reduced motion everything is simply present.
 */
export function QuoteTrace({ playKey, coverage, fields, thread, total, currency, billingPeriod }: QuoteTraceProps) {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="trace-h" className="rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-6 py-4">
        <h2 id="trace-h" className="text-xl font-semibold">
          How this price was built
        </h2>
        <p className="text-[15px] text-muted-foreground">
          {thread ? `From ${thread.senderName || thread.senderEmail}'s email.` : "From the customer's email."} Every line
          traces to what they wrote.
        </p>
      </div>

      <ol key={playKey} className="divide-y divide-border">
        {coverage.map((row, i) => {
          const said = evidenceFor(row.unit, fields);
          return (
            <motion.li
              key={row.unit}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-x-8 gap-y-1 px-6 py-4 md:grid-cols-[1fr_auto_14rem] md:items-baseline"
            >
              <p className="text-[15px] leading-relaxed">
                {said ? (
                  <>
                    <span className="text-subtle-foreground">They wrote </span>
                    <motion.mark
                      initial={reduce ? false : { backgroundSize: "0% 100%" }}
                      animate={{ backgroundSize: "100% 100%" }}
                      transition={{ duration: 0.4, delay: reduce ? 0 : i * 0.12 + 0.05, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        backgroundImage: "linear-gradient(var(--primary), var(--primary))",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "left center",
                      }}
                      className="rounded-[3px] px-1 text-primary-foreground"
                    >
                      “{said}”
                    </motion.mark>
                  </>
                ) : (
                  <span className="text-muted-foreground">{row.label}: no exact phrase on record.</span>
                )}
              </p>
              <p className="text-[15px] text-muted-foreground md:text-right">
                needs <span className="font-semibold text-foreground tabular-nums">{row.required.toLocaleString("en-IN")}</span>
              </p>
              <p className="text-[15px] md:text-right">
                <span className="text-muted-foreground">priced for </span>
                <span className="font-semibold tabular-nums text-foreground">{row.total.toLocaleString("en-IN")}</span>{" "}
                <span className="text-muted-foreground">{row.label}</span>
                {row.viaAddOns > 0 && (
                  <span className="block text-[13px] text-subtle-foreground">
                    {row.included.toLocaleString("en-IN")} in plan, {row.viaAddOns.toLocaleString("en-IN")} from add-ons
                  </span>
                )}
              </p>
            </motion.li>
          );
        })}
      </ol>

      <div className="flex items-baseline justify-between gap-4 border-t border-border bg-surface-sunken px-6 py-5">
        <span className="text-[15px] text-muted-foreground">Total per {billingPeriod}</span>
        <span className="font-display text-5xl font-semibold tabular-nums tracking-tight text-foreground md:text-6xl">
          <CountUp key={playKey} value={total} currency={currency} play />
        </span>
      </div>
    </section>
  );
}
