# Automated tests

Run all tests:

```bash
npm test
```

| File | Covers | Run |
|---|---|---|
| `src/lib/cost-engine.test.ts` | Published-price current cost | `npx vitest run src/lib/cost-engine.test.ts` |
| `src/lib/cost-engine.test.ts` | Cheapest model meeting quality tier | same |
| `src/lib/cost-engine.test.ts` | Frontier quality floor | same |
| `src/lib/cost-engine.test.ts` | Repeated-prefix cache math | same |
| `src/lib/cost-engine.test.ts` | 24-hour batch share math | same |
| `src/lib/cost-engine.test.ts` | Levers do not double-count | same |
| `src/lib/cost-engine.test.ts` | Efficient setup keeps only valid capacity savings | same |
| `src/lib/cost-engine.test.ts` | Annual and aggregate totals | same |
| `src/lib/schemas.test.ts` | Valid LLM extraction response | `npx vitest run src/lib/schemas.test.ts` |
| `src/lib/schemas.test.ts` | Invalid provider rejection | same |
| `src/lib/schemas.test.ts` | Invalid cache/batch share rejection | same |
| `src/lib/schemas.test.ts` | Valid workload identifiers | same |
| `src/lib/rate-limit.test.ts` | Per-IP request limit behavior | `npx vitest run src/lib/rate-limit.test.ts` |
