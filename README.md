# Quote24x7

> Salesman-style quotation assistant for Site24x7 India monitoring solutions.

Quote24x7 answers customer inquiries, asks for missing requirements, and when requirements are sufficient, replies with a priced breakdown plus a PDF quotation.

**Live:** [quotes.joanathan.in](https://quotes.joanathan.in)

Built as my first task as an intern at Zoho.

![Trace: the customer phrase, the priced line, and the total](docs/trace.gif)

*Trace: every line on a quote points back to the words the customer wrote. Nothing is priced that was not asked for.*

All prices are integer paise sourced directly from Site24x7 India pricing and Zoho Store rate cards. The system does not invent, estimate, interpolate, or divide prices. Code decides when to ask questions and when to quote; the language model never computes prices or decides workflow state.

---

## Capabilities

- **Inbound Email Processing**: Ingests emails via Resend webhooks with Svix signature verification, RFC threading (`Message-ID`, `In-Reply-To`, `References`), and replay deduplication.
- **Loop Prevention & Triage**: Filters auto-replies, postmaster notices, bounces, and bulk mailing lists. Blocks outbound dispatch to internal and Zoho domains.
- **Requirement Extraction & Clarification**: Tracks 6 monitoring units (hosts, basic monitors, advanced monitors, network components, RUM pageviews, AppLogs). When details are missing, asks at most 3 targeted questions per round (capped at 3 rounds).
- **Deterministic Pricing Engine**: Knapsack calculation across candidate plans (Lite, Starter, Web Performance, Professional, Classic, Enterprise, MSP). Line items compute as base plan list rate plus plan-specific add-on packs from Zoho Store.
- **PDF Generation**: Generates vector A4 estimate documents using `pdf-lib` with itemized line items, included allowances, transparent Zoho Store add-on references, and official Zoho quote terms.
- **Console**: Inbox with status filters, thread view (Needs, Quote, Reasoning), quote detail with Trace, catalogue browser, and a Proof page with benchmark cases.

---

## Screens

| Inbox | Thread |
|---|---|
| ![Inbox with the demo thread selected, light](docs/screenshots/inbox-desktop-light.png) | ![Thread with the customer email and stated needs, dark](docs/screenshots/thread-desktop-dark.png) |

| Quote with Trace | Customer proposal |
|---|---|
| ![Quote with both priced options and the Trace, light](docs/screenshots/quote-desktop-light.png) | ![Customer-facing proposal, light](docs/screenshots/proposal-desktop-light.png) |

| Quotes | Catalogue |
|---|---|
| ![Quotes list, dark](docs/screenshots/quotes-desktop-dark.png) | ![Catalogue, light](docs/screenshots/catalogue-desktop-light.png) |

| Proof | Health |
|---|---|
| ![Proof benchmark, dark](docs/screenshots/proof-desktop-dark.png) | ![Health checks, dark](docs/screenshots/health-desktop-dark.png) |

| Inbox on a phone | Thread on a phone | Quotes on a phone | Quote on a phone |
|---|---|---|---|
| ![Inbox, phone, dark](docs/screenshots/inbox-phone-dark.png) | ![Thread, phone, light](docs/screenshots/thread-phone-light.png) | ![Quotes list, phone, light](docs/screenshots/quotes-phone-light.png) | ![Quote, phone, dark](docs/screenshots/quote-phone-dark.png) |

Customer emails are masked for public visitors. The demo thread (Northwind Logistics) is fictional.

### Design

- **Palette:** Pine and Lime. Paper `#F1F4EF`, ink `#10231D`, pine `#0E4B3C`, lime `#B8E62E` (fill only).
- **Type:** Fraunces for headings and totals, Source Sans 3 for body, Courier Prime for reference numbers.
- **One signature moment:** Trace. Everything else stays plain.
- **Accessibility:** WCAG 2.1 AA contrast in both themes, 44px targets, keyboard support for tabs and the option picker, reduced motion respected.

Full system in [DESIGN.md](DESIGN.md).

---

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Database**: Supabase PostgreSQL with Row Level Security (RLS)
- **PDF Generation**: `pdf-lib`
- **Email Infrastructure**: Resend SDK, Svix Webhook Verification
- **Test Runner**: Native Node.js test runner (`node --test`)

---

## Getting Started

### 1. Installation

```bash
git clone https://github.com/JoanathanPS/Quote24x7.git
cd Quote24x7/apps/web
npm install
```

### 2. Environment Variables

Create `.env.local` based on `.env.example`:

```bash
cp .env.example .env.local
```

Required environment variables:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=ey...
RESEND_API_KEY=re_...
RESEND_WEBHOOK_SECRET=whsec_...
# Protects reset, test dispatch and simulated inbound. Required in production.
ADMIN_TOKEN=a-long-random-string
OUTBOUND_FROM_EMAIL="Quote24x7 <quotes@quotes.yourdomain.com>"
ALLOW_EXTERNAL_DISPATCH=false
GEMINI_API_KEY=...
```

### 3. Database Setup & Migrations

Quote24x7 uses Supabase as its runtime store for catalogue data, threads, messages, requirements, quotes, deliveries, webhook events, and knowledge.

```bash
# 1. Log in to Supabase CLI
npx supabase login

# 2. Link repository to your Supabase project
npx supabase link --project-ref your-project-ref

# 3. Apply schema migrations
npx supabase db push
```

> **Security Note:** All runtime tables enforce Row Level Security (RLS) with no policies for `anon` or `authenticated` roles. Backend access requires `SUPABASE_SERVICE_ROLE_KEY`.

### 4. Running Locally

```bash
# Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the console.

---

## Quality & Testing

```bash
# Run catalogue build, linter, typescript check, and test suite
npm run check

# Run unit and integration tests only
npm test
```

---

## License

MIT License. Quote24x7 was built as my first task as an intern at Zoho. It uses Site24x7 public pricing and is not an official Zoho or Site24x7 product.
