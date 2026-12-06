import test from "node:test";
import assert from "node:assert/strict";

import { threadUpdateForDelivery } from "./delivery-thread-status.ts";

const recipient = "buyer@example.com";

test("A delivered quote completes the thread", () => {
  const update = threadUpdateForDelivery("delivered", { quoteId: "qt_1", recipient }, "sending", "");
  assert.equal(update?.status, "completed");
});

test("A delivered clarification question keeps the thread waiting for the customer", () => {
  const update = threadUpdateForDelivery("delivered", { quoteId: null, recipient }, "awaiting_reply", "");
  assert.equal(update?.status, undefined, "status is left as awaiting_reply");
  assert.match(update?.statusDetail ?? "", /Question delivered/);
  assert.doesNotMatch(update?.statusDetail ?? "", /Proposal/);
});

test("A delivered unsupported-request notice does not change the thread", () => {
  assert.equal(threadUpdateForDelivery("delivered", { quoteId: null, recipient }, "unsupported", ""), null);
});

test("A bounce fails the thread", () => {
  const update = threadUpdateForDelivery("bounced", { quoteId: "qt_1", recipient }, "completed", "mailbox full");
  assert.equal(update?.status, "failed");
  assert.match(update?.statusDetail ?? "", /mailbox full/);
});
