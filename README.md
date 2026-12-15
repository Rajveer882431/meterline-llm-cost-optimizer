# Meterline LLM Cost Optimizer

Meterline is a free, no-login cost analysis app for engineers and founders who want to reduce LLM API spend without guessing about quality. It turns plain-English workload descriptions into reviewable structured inputs, calculates deterministic savings, and publishes a shareable report.

![Homepage](docs/homepage.png)
![Workload editor](docs/workload-editor.png)
![Savings report](docs/savings-report.png)

Demo video: [Add the published walkthrough link here](https://example.com/demo).

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The manual form works without API credentials. AI extraction needs `LLM_API_KEY`; report saving needs `DATABASE_URL`; email delivery needs `RESEND_API_KEY` and `EMAIL_FROM`.

Deploy to Vercel, configure the environment variables from `.env.example`, and provision the Neon database. The app creates its two tables on the first report request.

## Decisions

1. **Next.js App Router**: server routes keep secrets off the client while React gives a polished interactive form.
2. **Deterministic cost engine**: only intake uses an LLM; pricing and recommendations stay auditable and testable.
3. **Neon Postgres**: durable public reports and leads are available in serverless deployment without a long-running process.
4. **Fixed lever order**: downgrade, cache, batch, route, then committed capacity prevents overlapping savings.
5. **Email after results**: the lead form appears only after value is shown, protecting conversion quality and user trust.

## Scripts

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Live deployment

https://meterline-llm-cost-optimizer-nu.vercel.app
