# Architecture

```mermaid
flowchart LR
  U[Visitor] --> F[React workload form]
  F -->|plain-English text| I[/api/intake]
  I --> L[LLM JSON extraction]
  L --> V[Zod schema validation]
  V -->|review/edit| F
  F -->|validated workload| R[/api/reports]
  R --> E[Deterministic cost engine]
  E --> DB[(Neon Postgres)]
  DB --> P[/report/:id]
  P --> OG[Dynamic Open Graph image]
  P -->|optional email| C[/api/leads]
  C --> DB
  C --> M[Resend]
```

## Data flow

1. The browser persists workload lines in `localStorage`.
2. Plain-English text is sent only to the server-side intake route. The route caps input at 4,000 characters and applies an IP rate limit.
3. The model returns JSON, which is validated by Zod before it reaches the browser. Any timeout, provider error, malformed JSON, or schema failure returns a clear fallback to manual entry.
4. The user reviews and edits the extracted fields. The browser submits the validated workload to the report route.
5. The deterministic engine applies quality-tier filtering and non-overlapping savings in a fixed sequence. It stores the report in Postgres and returns a UUID URL.
6. The public report reads only report data; email and company fields live in the separate leads table and are never serialized to the public page.

## Stack choice

Next.js with React and TypeScript was chosen because it provides a single deployable application, server-only secrets, route handlers, metadata, and edge image generation. Zod provides runtime validation, Vitest supplies fast unit tests, Neon is serverless Postgres, and Resend is a minimal transactional email provider.

## Cost and latency bounds

- Intake is limited to 4,000 characters, 12 seconds, five requests per IP per minute, and a `$5` daily provider-spend cap documented in `PROMPTS.md`.
- The model is a small JSON-only extraction model. The application never asks it to calculate prices or recommendations.
- Report creation is deterministic and usually performs one database insert. It is not an LLM call.
- The application returns a manual-form fallback on every intake failure.

## Scaling to 10,000 reports/day

The first change would be to move rate-limit counters and the daily LLM spend ledger into Redis/Upstash instead of process memory. Add database indexes on report creation time and lead report ID, queue email delivery, cache public report reads, and use a provider-side batch/queue for intake. At that volume, add observability for route latency, provider failures, conversion, and database query time, plus regional deployment and a CDN for public reports and OG images.
