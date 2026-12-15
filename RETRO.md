# Retrospective

## 1. Hardest bug

The hardest bug was a mismatch between the cost-engine tests and the actual recommendation behavior. I had assumed the cheapest model meeting a “good” quality tier would be GPT-4o mini, but the engine correctly considered lower-priced cross-provider models. I found it by running the focused Vitest file and inspecting the ordered model candidates, then checked the pricing table and corrected the test rather than forcing a provider-specific result. The same pass exposed incorrect hand-calculated caching and batch expectations. The fix was to derive expected values directly from the published per-token differences and to assert the actual lever order.

## 2. Decision reversed

I initially planned to use a local JSON file as a lightweight report store. I reversed that after reviewing the deployment model: serverless instances have ephemeral writable storage and a public report must survive a cold start or redeploy. Neon Postgres became the source of truth, while local storage remains only for unfinished browser input. This made the architecture slightly more operationally complex but materially more reliable.

## 3. Intake prompt evolution

An early prompt asked the model to “extract a workload and recommend models.” It failed on input such as “We handle 40k support chats with a long system prompt and tag 200k tickets nightly.” The model often returned a prose preface, guessed output lengths, and proposed a model in the same JSON. I removed recommendation instructions, required JSON-only output, added explicit enums and ranges, and asked for an `inferredFields` array. The same input now produces reviewable lines and clearly marks values that were estimated.

## 4. AI coding tools

I used Copilot for scaffolding, repetitive TypeScript, and documentation structure. I did not trust it with pricing facts, security boundaries, or final business claims; those were checked against official pages and direct code tests. It once generated a report route with a duplicated `async` keyword and another UI handler with an invalid method call. TypeScript and ESLint caught both, and I reviewed the diffs before keeping them.

## 5. Self-rating

- **Discipline: 6/10** — The code and documentation are complete, but the build log accurately shows that the six-day window was not used.
- **Code quality: 8/10** — Strong types, tests, and separation are present; serverless rate-limit state still needs Redis for production scale.
- **Design sense: 8/10** — The interface is clear and share-oriented, with a restrained visual system.
- **Problem-solving: 8/10** — The core math and fallback paths are robust, and failures are made visible.
- **Product thinking: 7/10** — The lead flow and growth loop are well defined, but real customer validation is still pending.
