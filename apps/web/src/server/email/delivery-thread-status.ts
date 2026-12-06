import type { DeliveryRecord, EmailThread, ThreadStatus } from "../../types/domain.ts";

/**
 * What a delivery event should change on its parent thread, or null for nothing.
 *
 * Only a delivered quote finishes a thread. Any other delivered email (a clarification
 * question, an unsupported-request notice) keeps the status the inbound processor set;
 * a delivered question only records that it arrived.
 */
export function threadUpdateForDelivery(
  deliveryStatus: string,
  delivery: Pick<DeliveryRecord, "quoteId" | "recipient">,
  currentThreadStatus: ThreadStatus | undefined,
  detail: string
): Partial<EmailThread> | null {
  if (deliveryStatus === "delivered") {
    if (delivery.quoteId) {
      return { status: "completed", statusDetail: `Proposal verified delivered to ${delivery.recipient}` };
    }
    if (currentThreadStatus === "awaiting_reply") {
      return { statusDetail: `Question delivered to ${delivery.recipient}; waiting for their reply` };
    }
    return null;
  }
  if (deliveryStatus === "bounced" || deliveryStatus === "failed") {
    return { status: "failed", statusDetail: `Delivery failed: ${detail}` };
  }
  return null;
}
