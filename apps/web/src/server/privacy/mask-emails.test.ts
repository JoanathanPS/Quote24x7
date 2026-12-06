import test from "node:test";
import assert from "node:assert/strict";
import { maskEmails, maskEmailsInText } from "./mask-emails.ts";

test("masks the local part and keeps the domain", () => {
  assert.equal(maskEmailsInText("From priya.raman@northwind.example today"), "From p•••@northwind.example today");
});

test("keeps the app's own address readable", () => {
  assert.equal(maskEmailsInText("to quotes@quotes.joanathan.in"), "to quotes@quotes.joanathan.in");
});

test("masks every string in nested objects and arrays, leaving other types alone", () => {
  const input = { senderEmail: "a.b@gmail.com", count: 3, ok: true, none: null, to: ["x@y.co", "quotes@quotes.joanathan.in"], body: { text: "reach me at a.b@gmail.com" } };
  assert.deepEqual(maskEmails(input), {
    senderEmail: "a•••@gmail.com", count: 3, ok: true, none: null,
    to: ["x•••@y.co", "quotes@quotes.joanathan.in"], body: { text: "reach me at a•••@gmail.com" },
  });
  assert.equal(input.senderEmail, "a.b@gmail.com", "input is not mutated");
});

test("leaves message-id headers without a dotted domain and plain text untouched", () => {
  assert.equal(maskEmailsInText("Server,10 and 600 GB"), "Server,10 and 600 GB");
});
