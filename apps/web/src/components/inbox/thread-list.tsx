"use client";

import * as React from "react";
import Link from "next/link";
import { Tray } from "@phosphor-icons/react";

import { cn, formatRelativeTime } from "@/lib/utils";
import { formatMoney } from "@/server/pricing/money";
import type { EmailThread } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { getHumanStatus } from "@/components/inbox/thread-status";

/** True on screens wide enough to show the list and detail side by side. */
function useSplitView() {
  const [split, setSplit] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setSplit(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return split;
}

interface ThreadListProps {
  threads: EmailThread[];
  loading: boolean;
  error: boolean;
  filtered: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
}

export function ThreadList({ threads, loading, error, filtered, selectedId, onSelect, onRetry }: ThreadListProps) {
  const split = useSplitView();

  if (loading) {
    return (
      <ul className="divide-y divide-border" aria-busy="true" aria-label="Loading threads">
        {[1, 2, 3, 4, 5].map((i) => (
          <li key={i} className="space-y-2 px-4 py-4">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-1/4" />
          </li>
        ))}
      </ul>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={Tray}
        title="Could not load threads"
        description="The inbox did not respond. Your threads are safe. Try again."
        action={
          <button
            type="button"
            onClick={onRetry}
            className="min-h-11 rounded-md border border-border-strong px-4 text-sm font-medium hover:bg-muted"
          >
            Try again
          </button>
        }
      />
    );
  }

  if (threads.length === 0) {
    return (
      <EmptyState
        icon={Tray}
        title={filtered ? "No threads match" : "No threads yet"}
        description={
          filtered
            ? "Clear the search or pick another filter."
            : "When a customer emails a monitoring request, the thread appears here."
        }
      />
    );
  }

  return (
    <ul className="divide-y divide-border">
      {threads.map((thread) => {
        const selected = split && thread.id === selectedId;
        const status = getHumanStatus(thread.status);
        return (
          <li key={thread.id}>
            <Link
              href={`/threads/${thread.id}`}
              aria-current={selected ? "true" : undefined}
              onClick={(e) => {
                if (split) {
                  e.preventDefault();
                  onSelect(thread.id);
                }
              }}
              className={cn(
                "block px-4 py-3.5 transition-colors focus-visible:outline-offset-[-2px]",
                selected ? "bg-primary-soft" : "hover:bg-muted"
              )}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-[15px] font-semibold text-foreground">
                  {thread.senderName || thread.senderEmail}
                  {thread.organisation && (
                    <span className="font-normal text-muted-foreground">, {thread.organisation}</span>
                  )}
                </span>
                <time
                  dateTime={thread.lastMessageAt || thread.updatedAt}
                  className="shrink-0 text-[13px] text-subtle-foreground"
                >
                  {formatRelativeTime(thread.lastMessageAt || thread.updatedAt)}
                </time>
              </div>
              <p className={cn("mt-0.5 line-clamp-1 text-[15px]", selected ? "text-pine" : "text-foreground")}>
                {thread.subject}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <Badge variant={status.variant}>{status.label}</Badge>
                {thread.quoteTotal != null && thread.currency ? (
                  <span className="font-display text-[17px] font-semibold tabular-nums text-foreground">
                    {formatMoney(thread.quoteTotal, thread.currency)}
                  </span>
                ) : (
                  <span className="text-[13px] text-subtle-foreground">
                    {thread.messageCount} {thread.messageCount === 1 ? "message" : "messages"}
                  </span>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
