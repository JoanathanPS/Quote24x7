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
