import test from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import { extractPdfText } from "./resend-outbound.ts";

// A deflate stream ends with a 4-byte Adler-32 checksum. When its last byte is \n or \r,
// the extractor's EOL trim before "endstream" used to remove it and inflate failed, so the
// quote total went missing and the send check failed (a rare, data-dependent flake).
for (const eol of [0x0a, 0x0d]) {
  test(`reads text from a stream whose checksum ends in 0x${eol.toString(16)}`, () => {
    let i = 0;
    let deflated: Buffer;
    do {
      deflated = zlib.deflateSync(Buffer.from(`BT (Total 61,560 run ${i}) Tj ET`));
      i++;
    } while (deflated[deflated.length - 1] !== eol);
    const pdf = Buffer.concat([Buffer.from("%PDF-1.4\n1 0 obj\n<< >>\nstream\n"), deflated, Buffer.from("\nendstream\nendobj\n")]);
    assert.match(extractPdfText(pdf), /Total 61,560/);
  });
}
