# Quote24x7 design system

An invoice desk, not a cockpit. Paper-toned surfaces, serif totals, typewriter reference numbers, and one green accent that marks the moment a price is earned.

Tokens live in `apps/web/src/app/globals.css`. Decisions and their dates live in `CLAUDE.md`.

## Principles

- **Never invents a price.** The UI shows where every number came from. Trace is the proof.
- **One signature moment.** Trace on the quote page. Everything else stays plain.
- **Status is a mark plus a word.** Never colour alone, never a pill.
- **Borders do the work.** Shadows only lift overlays (dialogs, menus, tooltips).
- **Plain labels.** Nav and tabs use 1 to 2 words. No eyebrow labels, no em dashes, no decorative illustrations.

## Colour: Pine and Lime

| Token | Light | Dark | Use |
|---|---|---|---|
| `--background` | `#F1F4EF` | `#0A1512` | Page paper |
| `--surface` | `#FFFFFF` | `#101E19` | Cards, lists, inputs |
| `--foreground` | `#10231D` | `#E9F0EA` | Body text (14.8:1, 16:1) |
| `--muted-foreground` | `#4F6258` | `#9DB0A4` | Secondary text |
| `--subtle-foreground` | `#5B6F64` | `#86998D` | Meta text, placeholders (min 4.58:1) |
| `--pine` | `#0E4B3C` | `#5FB89F` | Text-safe brand colour, links, selected state |
| `--primary` (lime) | `#B8E62E` | `#B8E62E` | Fill only: primary buttons, Trace highlight. Ink text on lime is 11.3:1 |
| `--border` | `#D5DDD6` | `#1F332B` | Card edges, dividers |
| `--control-border` | `#788B7E` | `#5E7B6D` | Inputs, selects, outline buttons (3:1 or more) |
| `--ring` | `#0E4B3C` | `#5FB89F` | Focus ring |

Status colours (`--success`, `--warning`, `--danger`, `--info`) each ship a soft background and a text-safe foreground. Lime is never used for text.

## Type: invoice theme

| Role | Face | Token |
|---|---|---|
| Body, UI | Source Sans 3 | `font-sans` |
| Headings, totals | Fraunces (optical size axis) | `font-display` |
| Reference numbers, IDs | Courier Prime | `font-mono` |
| Wordmark only | Caveat | `components/ui/logo.tsx` |

- Minimum size is 13px. Body text is 15px.
- Totals use `tabular-nums`.
- No uppercase tracking labels.

## Layout and controls

- Mobile first. On phones the sidebar becomes a bottom tab bar.
- Every target is at least 44px: buttons `h-11`, tabs `min-h-11`, a switch hit area padded with `after:-inset-3`.
- Radius: `rounded-md` for controls, `rounded-xl` for cards.
- Nav: Inbox, Quotes, Catalogue, Proof, Tools.

## Motion

- **Trace** (`components/quotes/quote-trace.tsx`):
  - The customer's phrase is highlighted in lime.
  - Each priced line settles in, one after another.
  - The total counts up.
- Routine state changes are short fades of 150 to 220ms.
- `useReducedMotion` makes Trace instant and removes movement everywhere.

## Accessibility

- WCAG 2.1 AA contrast in both themes.
- Custom tab groups and the quote option radiogroup support Arrow, Home and End keys (`lib/roving.ts`).
- Search fields have visually hidden labels.
- Summaries use `aria-live="polite"`.
