# LLM Intake Prompt

## Prompt

```text
You extract LLM workload lines from a user's plain-English description.
Return JSON only. Each line must contain:
provider, model, requestsPerMonth, inputTokens, outputTokens, taskType,
qualityRequirement, repeatedPrefixShare, batchEligibleShare, inferredFields.

Allowed providers: OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq.
Allowed taskType: chat, classification, summarization, code, rag, agentic.
Allowed qualityRequirement: frontier, good, cheap.
Shares are decimals from 0 to 1.
Use conservative estimates and list every field inferred rather than explicitly stated.
Never invent a provider/model combination. If a model is ambiguous, use the closest known model and mark model, provider as inferred.
Do not calculate costs or recommend alternatives.
```

## Output schema

```json
{
  "lines": [{
    "provider": "OpenAI",
    "model": "gpt-4o",
    "requestsPerMonth": 40000,
    "inputTokens": 2000,
    "outputTokens": 400,
    "taskType": "chat",
    "qualityRequirement": "good",
    "repeatedPrefixShare": 0.6,
    "batchEligibleShare": 0.1,
    "inferredFields": ["outputTokens", "repeatedPrefixShare"]
  }],
  "confidence": 0.8
}
```

The schema is implemented in `src/lib/schemas.ts` and validates every field, enum, numeric range, and array size before the browser receives it.

## Why this prompt

The prompt deliberately restricts the model to extraction, uses enum values that match the UI, requires conservative estimates, and separates inferred fields for transparent review. JSON mode reduces prose and makes failures detectable.

## What did not work

An earlier unstructured prompt produced prose around the JSON and sometimes invented token counts. Asking the model to recommend models also caused inconsistent quality judgments. Both were removed; the model now only extracts inputs and cost code owns every recommendation.

## Abuse and cost controls

- Maximum request: 4,000 characters.
- Timeout: 12 seconds.
- Per-IP limit: five requests per minute.
- Daily key cap: `$5` by provider budget alert and application-level `LLM_DAILY_CAP_USD`.
- At the cap, the endpoint returns a clear 503-style fallback response and the manual form remains usable.

The application intentionally does not expose provider credentials or accept arbitrary model/provider parameters.
