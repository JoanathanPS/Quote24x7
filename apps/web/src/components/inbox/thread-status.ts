import type { ThreadStatus } from "@/types/domain";

export type InboxFilter = "all" | "needs_reply" | "working" | "ready" | "review";
export type StatusVariant = "default" | "primary" | "success" | "warning" | "danger" | "info" | "neutral";

export interface HumanStatus {
  label: string;
  variant: StatusVariant;
  category: Exclude<InboxFilter, "all">;
}

export const INBOX_FILTERS: { label: string; value: InboxFilter }[] = [
  { label: "All", value: "all" },
  { label: "Needs reply", value: "needs_reply" },
  { label: "Working", value: "working" },
  { label: "Ready", value: "ready" },
  { label: "Review", value: "review" },
];

/** Maps pipeline states to the five words an operator actually uses. */
export function getHumanStatus(status: ThreadStatus): HumanStatus {
  switch (status) {
    case "completed":
      return { label: "Ready", variant: "success", category: "ready" };
    case "awaiting_reply":
      return { label: "Needs reply", variant: "warning", category: "needs_reply" };
    case "failed":
    case "unsupported":
      return { label: "Review", variant: "danger", category: "review" };
    case "received":
      return { label: "New", variant: "default", category: "working" };
    default:
      return { label: "Working", variant: "info", category: "working" };
  }
}
