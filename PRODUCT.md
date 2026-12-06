# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: recruiters and hiring engineers who open quotes.joanathan.in from a portfolio link, with a few minutes and no context. They need to understand what the product does and judge the builder's craft.

Secondary: sales engineers and technical account operators who triage customer monitoring inquiries by email and send priced quotes. Their workflows must stay fully working.

## Product Purpose
Quote24x7 reads a customer's monitoring requirements from an email, asks for what is missing, prices a plan from the Site24x7 India catalogue, and replies with a breakdown and a PDF quotation. An operator can review, edit, hold, or send. Success: a visitor grasps this in under 30 seconds and trusts the numbers.

## Positioning
It never invents a price. Code computes every figure in integer paise from the catalogue. The language model only reads emails and drafts questions. Every line item traces back to a sentence the customer wrote and a catalogue row.

## Operating Context
Inbound email through Resend webhooks with RFC threading. Up to 3 clarification rounds, 3 questions each. Six sizing units: hosts, basic monitors, advanced monitors, network components, RUM pageviews, AppLogs. Deterministic PDF output with `pdf-lib`. Supabase storage. Delivery tracking. A benchmark harness scores extraction and pricing against labelled cases.

## Capabilities and Constraints
- Inbox of threads with status, message history, attachments, and delivery state.
- Requirement extraction shown as stated, assumed, or missing.
- Plan options and itemised quote per thread, versioned, with PDF.
- Catalogue of plans and add-on packs with source references.
- Benchmark results (v2 dataset) as evidence of accuracy.
- Knowledge documents, deliveries, health, settings are operator tools, not the story.
- Constraint: UI changes only. API shapes under `/api/v1/*` and the server layer stay unchanged.
- Constraint: independent internship project. Not an official Zoho or Site24x7 product. This disclaimer must stay visible.
- Constraint: the live site must never show an empty or broken first screen. It needs seeded demo threads.
- Terminology: "thread" for a customer conversation, "quote" for the priced result, "catalogue" for the price book.

## Brand Commitments
- Name: Quote24x7.
- Asset: logo at `apps/web/public/logo.png` (cloud with radar target, blue "Quote", navy "24x7"). Palette and type derive from it, not from a template.
- Voice: precise, plain, no hype. Plain 1 to 2 word navigation labels. No eyebrow labels. No em dashes.
- Not Site24x7 green. Not a copy of Zoho or ManageEngine branding.

## Evidence on Hand
- Benchmark v2 datasets and results in `apps/web/benchmark-dataset-v2.json` and `benchmark-results/`. Recent commit history records a 100% exact quantity match on v2. Quote exact figures from the results files, never from memory.
- Test attachments (PDF, XLSX, DOCX, CSV, images) for realistic demo threads.
- Catalogue sources saved from Site24x7 pages.
- Absent: customer testimonials, usage numbers, pricing of Quote24x7 itself. Do not fabricate.

## Product Principles
1. A number on screen must be traceable to a source on screen.
2. Say what the system understood, assumed, and could not find. Never blur the three.
3. The operator stays in control. Send, edit, hold are explicit.
4. First screen explains the product by showing it working, not by describing it.
5. Plain words. A stranger reads every label without a glossary.

## Accessibility & Inclusion
WCAG 2.1 AA. 44px touch targets. Light and dark themes. Mobile first. `prefers-reduced-motion` respected. Status never carried by colour alone.
