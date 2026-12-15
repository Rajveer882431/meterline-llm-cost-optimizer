import { describe, expect, it } from "vitest";
import { batchSavings, calculateLine, calculateReport, roundMoney } from "./cost-engine";
import { getModel } from "./models";
import type { WorkloadLine } from "./types";

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "test-line",
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requestsPerMonth: 100_000,
  inputTokens: 2_000,
  outputTokens: 400,
  taskType: "chat",
  qualityRequirement: "good",
  repeatedPrefixShare: 0.5,
  batchEligibleShare: 0.5,
  ...overrides,
});

describe("cost engine", () => {
  it("calculates current cost from published per-token prices", () => {
    const result = calculateLine(line());
    expect(result.currentCost).toBeCloseTo(3200, 5);
  });

  it("recommends the cheapest model that meets the quality tier", () => {
    const result = calculateLine(line());
    expect(result.recommendedModel.id).toBe("mistral-small-4");
  });

  it("never recommends a model below the required quality tier", () => {
    const result = calculateLine(line({ qualityRequirement: "frontier" }));
    expect(result.recommendedModel.tier).toBe(1);
  });

  it("applies caching only to repeated input tokens", () => {
    const result = calculateLine(line({ repeatedPrefixShare: 0.5, qualityRequirement: "frontier" }));
    expect(result.leverSavings.caching).toBeCloseTo(63.8, 5);
  });

  it("uses batch pricing only for eligible traffic", () => {
    const model = getModel("gpt-6.3-astra");
    if (!model) throw new Error("Test model missing");
    expect(batchSavings(model, line({ batchEligibleShare: 0.5 }))).toBeCloseTo(800, 5);
  });

  it("does not double-count caching on the current model after downgrade", () => {
    const result = calculateLine(line({ qualityRequirement: "frontier" }));
    expect(result.leverSavings.caching).toBeCloseTo(63.8, 5);
    expect(result.optimizedCost).toBeGreaterThanOrEqual(0);
  });

  it("keeps the assumed committed-capacity discount on an efficient setup", () => {
    const result = calculateLine(line({
      model: "ministral-3-3b",
      qualityRequirement: "cheap",
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
    }));
    expect(result.leverSavings.committed).toBeCloseTo(4.8, 2);
  });

  it("aggregates annual savings and lever totals", () => {
    const report = calculateReport([line()]);
    expect(report.annualSavings).toBe(roundMoney(report.monthlySavings * 12));
    expect(report.currentMonthlyCost).toBeGreaterThan(report.optimizedMonthlyCost);
  });
});
