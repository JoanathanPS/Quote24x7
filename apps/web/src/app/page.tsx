"use client";

import * as React from "react";
import { rovingKeyDown } from "@/lib/roving";
import { ArrowClockwise, MagnifyingGlass } from "@phosphor-icons/react";

import { useThreads } from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThreadList } from "@/components/inbox/thread-list";
import { ThreadDetail } from "@/components/inbox/thread-detail";
import { INBOX_FILTERS, getHumanStatus, type InboxFilter } from "@/components/inbox/thread-status";

export default function InboxPage() {
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<InboxFilter>("all");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const { data: threads, isLoading, isError, isFetching, refetch } = useThreads();

  const visible = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return (threads ?? []).filter((t) => {
      if (filter !== "all" && getHumanStatus(t.status).category !== filter) return false;
      if (!q) return true;
      return [t.senderEmail, t.senderName, t.organisation, t.subject].some((v) => v?.toLowerCase().includes(q));
    });
  }, [threads, filter, search]);

  const counts = React.useMemo(() => {
    const c: Record<InboxFilter, number> = { all: 0, needs_reply: 0, working: 0, ready: 0, review: 0 };
    for (const t of threads ?? []) {
      c.all += 1;
      c[getHumanStatus(t.status).category] += 1;
    }
    return c;
  }, [threads]);

  // Keep a valid selection for the split view.
  React.useEffect(() => {
    if (visible.length === 0) {
      setSelectedId(null);
    } else if (!selectedId || !visible.some((t) => t.id === selectedId)) {
      setSelectedId(visible[0]?.id ?? null);
    }
  }, [visible, selectedId]);

  const selected = threads?.find((t) => t.id === selectedId) ?? null;

  const summary = threads
    ? `${counts.needs_reply} need a reply, ${counts.ready} ready to send, ${counts.review} to review.`
    : "Loading your threads.";

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[88rem] flex-1 flex-col gap-4">
      <header className="flex shrink-0 items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Inbox</h1>
          <p className="mt-1 text-[15px] text-muted-foreground" aria-live="polite">
            {summary}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>
          <ArrowClockwise className={cn("size-4", isFetching && "animate-spin")} aria-hidden="true" />
          <span className="max-sm:sr-only">{isFetching ? "Refreshing" : "Refresh"}</span>
        </Button>
      </header>

      <div className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div role="tablist" onKeyDown={(e) => rovingKeyDown(e, "tab")} aria-label="Filter threads" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {INBOX_FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "flex min-h-11 items-center gap-2 rounded-md px-3 text-[15px] whitespace-nowrap transition-colors",
                  active
                    ? "bg-foreground font-semibold text-background"
                    : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {f.label}
                <span className={cn("text-[13px] tabular-nums", active ? "text-background/70" : "text-subtle-foreground")}>
                  {counts[f.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative xl:w-80">
          <label htmlFor="inbox-search" className="sr-only">
            Search threads
          </label>
          <MagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground"
          />
          <input
            id="inbox-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, company, subject"
            className="h-11 w-full rounded-md border border-control bg-surface pl-9 pr-3 text-[15px] text-foreground placeholder:text-subtle-foreground focus-visible:outline-2 focus-visible:outline-offset-0"
          />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-[minmax(22rem,2fr)_minmax(0,3fr)]">
        <div className="min-h-0 overflow-y-auto rounded-xl border border-border bg-surface">
          <ThreadList
            threads={visible}
            loading={isLoading}
            error={isError}
            filtered={filter !== "all" || search.trim() !== ""}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onRetry={() => void refetch()}
          />
        </div>

        <div className="hidden min-h-0 min-w-0 xl:block">
          {selected ? (
            <ThreadDetail thread={selected} />
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border-strong p-8 text-center text-[15px] text-muted-foreground">
              Select a thread to see what was asked and how it was priced.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
