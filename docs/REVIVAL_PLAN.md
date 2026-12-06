# Quote24x7 Revival Plan

Audit date: 2026-12-06. Live site: quotes.joanathan.in. Original saved on branch `v1-original` (pushed).

Goal: same app, same name, much better craft. Portfolio piece for recruiters.

## 1. What is broken

### Design
| Problem | Evidence |
|---|---|
| Brand mismatch. Logo is vivid blue plus navy. UI accent is indigo-violet. | `public/logo.png` vs `--primary: oklch(0.545 0.195 278)` in `globals.css` |
| Template look. Inter plus JetBrains Mono, rounded cards in cards, pill badges everywhere. | `app/layout.tsx` |
| Text too small. 213 uses of `text-[9-11px]`. Unreadable on phone. | grep across `app/` and `components/` |
| Eyebrow labels. 51 uppercase tracked micro-labels, plus a sidebar section label "Operations & Diagnostics". | grep `uppercase` |
| Em dashes in UI copy and metadata. 9 files, including page title "Quote24x7 — Console". | grep `—` |
| Nav has 8 items, one 2 words ("AI Benchmark"), one jargon ("Knowledge"). Developer pages (Health, Benchmark, Deliveries, Settings) sit beside the product. | `components/layout/sidebar.tsx` |
| Live inbox shows empty skeleton panel ("Extracted monitoring sizing") with no data and a test thread "test mail" on top. First impression is broken. | live screenshot |
| Dense two-pane layout does not collapse into a real mobile flow. Touch targets under 44px. | live screenshot, button sizes |
| Docs contradict code. `DESIGN.md` says dark-first, heavy motion choreography. Tokens default light, motion lives in 3 files only. | `DESIGN.md` vs `globals.css` |
| No signature moment. Everything has equal weight. | whole app |

### Code
| Problem | Evidence |
|---|---|
| Giant page files. Benchmark 1101 lines, thread 1032, quote 832, deliveries 688, inbox 612. Logic, data and markup mixed. | `wc -l` |
| Lint fails: 3 errors, 9 warnings, all in `scripts/`. App code is clean. `tsc --noEmit` passes. | `npm run lint` |
| `PRODUCT.md` and `DESIGN.md` are stale and describe a different product than the shipped one. | read |

### Repo hygiene
| Problem | Evidence |
|---|---|
| `apps/web/apps/web/test-attachments/` is a nested accident, 37 tracked files, 312 KB duplicated. | `git ls-files` |
| Test attachments exist in 3 places: `test-attachments/`, `apps/test-attachments/`, `apps/web/test-attachments/`. | `du` |
| `catalogue-sources/` is duplicated (31 MB at root, 20 MB in `apps/web`). Saved vendor HTML pages with JS and images. | `du` |
| Tracked artifacts: `check.log`, `harness-ai-*.log`, `tsconfig.tsbuildinfo`. | `ls apps/web` |
| `Screenshots/` duplicates the same images at 3 levels. | `git ls-files` |
| 9 stale local and remote branches (`backup-*`, `wip/*`, `master`, `production`). | `git branch -a` |
| README has no screenshots, no demo, no live link. | read |

## 2. What to keep

- Whole server layer: pricing engine (integer paise, no model-computed prices), extraction, email pipeline, Resend inbound and outbound, PDF renderer, Supabase schema and migrations, API routes `/api/v1/*`.
- Tests under `src/server/**` and the benchmark runner, datasets, and results. The 100% exact quantity match on v2 is the strongest recruiter claim. Show it, do not bury it.
- Name Quote24x7, logo asset, and domain.
- Token architecture: CSS variables mapped through Tailwind `@theme`, light plus dark. Replace the values, keep the plumbing.
- Radix primitives (dialog, select, tabs, tooltip, dropdown, switch). Accessibility behavior is free there.
- Data hooks (`use-api.ts`, `api-client.ts`) and TanStack Query setup.
- Visible focus ring rule in `globals.css`.
- Product positioning: deterministic, never invents a price, every line item traceable. This becomes the story of the redesign.

## 3. What to cut

- Hand-built dense "ops cockpit" chrome: KPI HUD, filter ribbon with keyboard counters, avatar tints, inline requirement chips.
- Gradient and blur effects (3 gradients, 5 blur or pulse uses).
- Eyebrow labels, section kickers, em dashes.
- Decorative status pill colors beyond 4 semantic ones.
- Sidebar section split. Developer pages move behind one "Tools" entry or a secondary menu.
- Duplicate test assets, saved vendor HTML, tracked logs, stale branches (after confirmation, nothing deleted without asking).
- Stale `DESIGN.md` sections. Rewrite from the chosen direction.

## 4. Phased plan

Each phase ends with: typecheck, lint, tests, screenshots (desktop and phone, light and dark), critique, commit to main, push, verify the Vercel deploy in the browser.

| Phase | Work | Done when |
|---|---|---|
| 0. Baseline | `v1-original` branch pushed. `CLAUDE.md` created to log every decision. | Done |
| 1. Revival | Fix 3 lint errors. Remove nested `apps/web/apps`, tracked logs, tsbuildinfo. Dedupe test attachments and screenshots. Keep `catalogue-sources` out of git or in one place (ask first). Seed a clean demo dataset so the live inbox is never empty. | `npm run check` green. Live inbox shows real demo threads. |
| 2. Interview | Run `/impeccable` interview. Write `PRODUCT.md` (users, purpose, tone, anti-references). | You approve `PRODUCT.md`. |
| 3. Direction | 3 distinct visual directions, each with one metaphor. Token plan: 4 to 6 hex colours from the logo, fonts, layout sketch. You pick one. | Direction chosen, tokens approved before any code. |
| 4. Plan | Write `docs/APP_REDESIGN_PLAN.md`: screens, order, signature moment, nav labels, copy rules. | You approve. |
| 5. Foundation | New tokens, fonts, base components (button, input, badge, table, dialog), shell with 1 to 2 word nav, mobile first, 44px targets, reduced motion. | Shell and primitives pass screenshots in 4 configs. |
| 6. Screens | In order: Inbox, Thread, Quote, Quotes list, Catalogue, then Deliveries, Health, Benchmark, Settings, Knowledge, public Proposal. Split giant pages into components as each is rebuilt. | Every screen rebuilt and verified live. |
| 7. Signature moment | One moment only. Everything else plain. Candidate: quote reveal, where a requirement email resolves into a priced, traceable line-item list. | Works with `prefers-reduced-motion`. |
| 8. Quality gate | `design:accessibility-review`, `design:ux-copy`, contrast check, keyboard pass. | No AA failures. |
| 9. Showcase | README with screenshots and GIF, live link, benchmark result, architecture note. Clean branches. | README renders well on GitHub. |

## 5. Rules for the redesign

Plain 1 to 2 word nav labels. No eyebrow labels. No em dashes. No decorative illustrations. Light and dark themes. 44px touch targets. Mobile first. Reduced motion respected. Palette and type taken from the Quote24x7 logo, not a template. Commit as the user only. No Claude credit lines.

## 6. Risks

- Live data: the deployed app reads Supabase. Redesign must not change API shapes. UI-only commits.
- Pushing straight to main deploys each commit. Keep every commit shippable.
- Duplicate-asset cleanup rewrites nothing in history, but removing tracked files is permanent on main. `v1-original` keeps the old tree.
