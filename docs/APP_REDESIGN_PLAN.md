# Quote24x7 App Redesign Plan

UI only. No change to `src/server`, `/api/v1/*`, schema, or tests. Direction: neat, clean dashboard, antislop rules applied while building. Original on branch `v1-original`.

Design Read: B2B quoting console for recruiters and sales engineers, clean modern language, dial ENERGY 2 / RHYTHM 2 / MOTION 1 (one signature exception).

## 1. Tokens

Palette: 2 core colours plus 1 accent. Semantic status colour is separate and never carries meaning alone.

| Role | Light | Dark | Reason |
|---|---|---|---|
| Paper (page) | `#F1F4EF` | `#0A1512` | Faint green-grey, not white. Gives the surface cards something to sit on. |
| Surface | `#FFFFFF` | `#101E19` | Panels. |
| Ink (text) | `#10231D` | `#E9F0EA` | Green-black. Contrast on paper 15:1. |
| Muted text | `#4F6258` | `#9DB0A4` | 5.6:1 on paper. |
| Pine (core 2) | `#0E4B3C` | `#5FB89F` | Selected row, headings emphasis, links, charts. |
| Lime (accent) | `#B8E62E` | `#B8E62E` | Primary actions only. Always filled, always with ink text (`#10231D`, 11:1). |
| Line | `#D5DDD6` | `#1F332B` | Hairlines. |
| Danger | `#B3321F` | `#FF8A73` | Needs review. Always paired with a mark and a word. |

Accent rule: lime appears only on things you can press, plus the single signature moment. Nowhere else.

Type:
| Use | Face | Reason |
|---|---|---|
| Headings, totals, wordmark | Fraunces | Invoice-style serif. Gives totals and the wordmark weight without decoration. |
| UI and body | Source Sans 3 | Neutral and highly legible at 14 to 16px. Tabular figures available. |
| IDs, refs | Courier Prime | Typewriter mono reserved for reference numbers and catalogue codes only. |

Scale (px): 13 meta, 15 body, 17 row title, 22 section, 32 page title, 56 total figure. Nothing below 13.

Shape: radius 6px controls, 10px panels, no pills. Borders, not shadows. One shadow level for dialogs only. 44px minimum targets. Status is a small square mark plus a word: filled pine = ready, hollow = waiting, struck = needs review.

Motion: 120 to 180ms state changes. Respect `prefers-reduced-motion`.

## 2. Navigation (1 to 2 words)

Inbox, Quotes, Catalogue, Proof, Tools.

- Proof = benchmark results.
- Tools = deliveries, health, knowledge, settings (one page with sections).
- Sidebar on desktop, bottom bar on phone. Active item carries a pine marker and bold weight, kept when collapsed.

## 3. Layout sketch

```
Desktop                                              Phone
+------+------------------+----------------------+   +------------------+
| Nav  | Thread list      | Thread detail        |   | Thread list      |
|      | search, filter   | email | requirements |   | tap -> detail    |
| Inbox| row: name        | quote lines | total  |   | detail has tabs: |
| Quote| subject, status  | [Send] [Edit] [Hold] |   | Email Quote PDF  |
| Cat. | amount           |                      |   +------------------+
| Proof|                  |                      |   | Inbox Quotes ... |
| Tools|                  |                      |   +------------------+
+------+------------------+----------------------+
```

No stat-card row. A single sentence above the list states the count that matters: "3 need a reply, 2 ready to send."

## 4. Signature moment (one)

Trace. Opening a quote highlights each requirement phrase in the customer email in lime, then the matching priced line slides in with a matching number, then the total counts up once. Shows the claim: every price traces to a sentence and a catalogue row. Instant under reduced motion. Nothing else on the site animates beyond state changes.

## 5. Screen order

Each: rebuild, typecheck, screenshots (desktop, phone, light, dark), critique, commit to main, push, verify the deploy.

1. Foundation: tokens in `globals.css`, fonts in `layout.tsx`, button, input, badge (status mark), card, table, tabs, dialog restyle. Text wordmark replaces logo image. Remove em dashes from titles.
2. Shell: sidebar and bottom bar, top bar reduced to search and theme.
3. Inbox (`app/page.tsx`): list plus detail. Split file into components.
4. Thread (`threads/[id]`): split 1032-line page into email, requirements, quote, decision panels.
5. Quote (`quotes/[id]`) with the Trace moment, and Quotes list.
6. Catalogue.
7. Proof (benchmark), reading numbers from existing API only.
8. Tools (deliveries, health, knowledge, settings) as sections of one page. Old routes redirect.
9. Public proposal page.
10. Quality gate: design:accessibility-review, design:ux-copy.
11. README with screenshots and GIF. Delete `docs/previews/`.

## 6. Rules

No eyebrow labels, no em dashes, no decorative illustration or icons without meaning, real data or labelled placeholder only, empty, loading and error states on every data view, keyboard and focus visible, both themes working, nav items must resolve.

## 7. Open items

- Live demo needs seeded threads so the first screen is never empty. Needs your OK before I write to Supabase.
- Logo image is dropped from the UI for a text wordmark. Proposal PDF layout is backend and stays.
