import { describe, expect, it } from "vitest";
import { intakeResponseSchema, workloadListSchema } from "./schemas";

const validLine = {
  provider: "OpenAI",
  model: "gpt-4o",
  requestsPerMonth: 40_000,
  inputTokens: 2_000,
  outputTokens: 400,
  taskType: "chat",
  qualityRequirement: "good",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0.1,
};

describe("LLM output validation", () => {
  it("accepts a complete structured intake response", () => {
    const result = intakeResponseSchema.safeParse({
      lines: [{ ...validLine, inferredFields: ["outputTokens"] }],
      confidence: 0.8,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid provider names", () => {
    const result = intakeResponseSchema.safeParse({
      lines: [{ ...validLine, provider: "Unknown", inferredFields: [] }],
      confidence: 0.8,
    });
    expect(result.success).toBe(false);
  });

  it("rejects shares outside the 0–1 range", () => {
    const result = intakeResponseSchema.safeParse({
      lines: [{ ...validLine, repeatedPrefixShare: 1.2, inferredFields: [] }],
      confidence: 0.8,
    });
    expect(result.success).toBe(false);
  });

  it("validates workload IDs before report creation", () => {
    const result = workloadListSchema.safeParse([{ ...validLine, id: "line-1" }]);
    expect(result.success).toBe(true);
  });
});
