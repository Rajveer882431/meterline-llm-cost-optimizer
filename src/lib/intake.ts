import { intakeResponseSchema } from "./schemas";

export const INTAKE_PROMPT = `You extract LLM workload lines from a user's plain-English description.
Return JSON only. Each line must contain:
provider, model, requestsPerMonth, inputTokens, outputTokens, taskType,
qualityRequirement, repeatedPrefixShare, batchEligibleShare, inferredFields.

Allowed providers: OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq.
Allowed taskType: chat, classification, summarization, code, rag, agentic.
Allowed qualityRequirement: frontier, good, cheap.
Shares are decimals from 0 to 1.
Use conservative estimates and list every field inferred rather than explicitly stated.
Never invent a provider/model combination. If a model is ambiguous, use the closest known model and mark model, provider as inferred.
Do not calculate costs or recommend alternatives.`;

export async function extractWorkload(description: string) {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) throw new Error("LLM intake is not configured");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    const response = await fetch(`${process.env.LLM_BASE_URL ?? "https://api.openai.com/v1"}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL ?? "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: INTAKE_PROMPT },
          { role: "user", content: description },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) throw new Error(`LLM provider returned ${response.status}`);
    const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("LLM response contained no JSON");
    return intakeResponseSchema.parse(JSON.parse(content));
  } finally {
    clearTimeout(timeout);
  }
}
