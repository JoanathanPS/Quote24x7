# Quote24x7 redesign: decision log

Every decision the owner makes goes here, newest last.

## Standing rules
- Commit as the owner only. No Co-Authored-By, Claude-Session, or "Generated with Claude" lines anywhere.
- Push to main. Verify each deploy in the browser at quotes.joanathan.in.
- Same app, same name (Quote24x7), same backend. UI only.
- Original saved on branch `v1-original`.
- Rules: plain 1 to 2 word nav labels, no eyebrow labels, no em dashes, no decorative illustrations, light and dark themes, 44px targets, mobile first, reduced motion respected.
- Palette and type come from the logo (`apps/web/public/logo.png`), not a template.
- One signature moment only. Everything else plain.
- After every change: Playwright screenshots (desktop and phone, both themes), then critique.
- Finish with design:accessibility-review and design:ux-copy, then README with screenshots and GIF.

## Decisions
- 2026-12-06: Audit written to `docs/REVIVAL_PLAN.md`.
- 2026-12-06: Interview. Audience: recruiters first, operators second. Core claim: never invents a price. Prominent: inbox and threads, quote and PDF, catalogue, benchmark. PRODUCT.md rewritten.
- 2026-12-06: Owner rejected the Drawing Sheet and the other 2 metaphors as "kinda dumb". New brief: neat, clean dashboard, use antislop, colours can be real inventive (logo blue no longer binding). UI only, no backend changes. Goal: pretty resume showcase.
- Local preview file `docs/previews/drawing-sheet.html` is a rejected concept, delete before final.
- 2026-12-06: Palette chosen: Pine and Lime (paper #F1F4EF, ink #10231D, pine #0E4B3C, lime accent #B8E62E, dark paper #0A1512). Logo: text wordmark, image dropped from UI. antislop mode: during. Fonts: Bricolage Grotesque, Hanken Grotesk, Red Hat Mono. Nav: Inbox, Quotes, Catalogue, Proof, Tools. Signature moment: Trace (email phrases to priced lines to total). Full plan in docs/APP_REDESIGN_PLAN.md.
- 2026-12-06: Done and live: tokens, fonts, wordmark, 5-item nav (Inbox, Quotes, Catalogue, Proof, Tools), mobile tab bar, rebuilt Inbox. Local dev has ALLOW_EXTERNAL_DISPATCH=true on real Supabase: never click Send while testing. Remaining: Thread, Quote (Trace moment), Quotes, Catalogue, Proof, Tools pages, Proposal, a11y and copy review, README + GIF.
- 2026-12-06: Quotes list and Quote detail rebuilt. Trace moment lives in `components/quotes/quote-trace.tsx` (lime phrase highlight, per-line settle, total count-up, instant under reduced motion). Table header and card primitives restyled. Remaining: Thread, Catalogue, Proof, Tools, Proposal, a11y and copy review, README + GIF.
- 2026-12-06: Quote deploy verified live (6c2b9d5). Thread page rebuilt: tabs Needs, Quote, Reasoning. Removed the Dispatch and Hold buttons because they only showed a fake banner and did nothing.
- 2026-12-06: Owner disliked the v1-style fonts. New invoice theme: Fraunces (headings, totals), Source Sans 3 (body), Courier Prime (reference numbers), Caveat (signed wordmark only). Replaces Bricolage, Hanken, Red Hat Mono.
- 2026-12-06: Removed fake Retry buttons on Deliveries (no retry API exists). Benchmark page hardcodes fallback numbers and competitor rows; left as is, flagged to owner.
- 2026-12-06: Accessibility review: control borders raised to 3:1 (`--control-border`), arrow-key nav for tab groups and the quote option radiogroup (`lib/roving.ts`). Copy review: error states unified to "Could not load X" plus "Try again". DESIGN.md rewritten to the built system. README gained Trace GIF and screenshots. `docs/previews/` deleted.
- 2026-12-06: Inbox and Thread screenshots added to README with personal email blurred (blur built into `tools/ui-shots/shoot.mjs`). Screenshot and GIF tooling moved into the repo at `tools/ui-shots/`.
