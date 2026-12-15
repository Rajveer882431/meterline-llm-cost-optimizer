import { getModel, MODELS, qualityCeiling } from "./models";
import type {
  CostReport,
  LeverSavings,
  LineResult,
  ModelDefinition,
  WorkloadLine,
} from "./types";

const ROUTING_SHARE = 0.35;
const COMMITTED_DISCOUNT = 0.2;

export const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const tokenCost = (
  model: ModelDefinition,
  inputTokens: number,
  outputTokens: number,
) =>
  (inputTokens * model.inputPerMillion + outputTokens * model.outputPerMillion) / 1_000_000;

export const batchSavings = (
  model: ModelDefinition,
  line: WorkloadLine,
) =>
  line.batchEligibleShare *
    ((model.inputPerMillion - (model.batchInputPerMillion ?? model.inputPerMillion)) *
      line.inputTokens *
      line.requestsPerMonth /
      1_000_000 +
      (model.outputPerMillion - (model.batchOutputPerMillion ?? model.outputPerMillion)) *
      line.outputTokens *
      line.requestsPerMonth /
      1_000_000);

export function recommendModels(line: WorkloadLine): ModelDefinition[] {
  const ceiling = qualityCeiling(line.qualityRequirement);
  return MODELS.filter(
    (model) => (model.taskTiers[line.taskType] ?? 99) <= ceiling,
  ).sort((a, b) => {
    const costA = tokenCost(a, line.inputTokens, line.outputTokens);
    const costB = tokenCost(b, line.inputTokens, line.outputTokens);
    return costA - costB;
  });
}

export function calculateLine(line: WorkloadLine): LineResult {
  const current = getModel(line.model);
  if (!current) throw new Error(`Unknown model: ${line.model}`);

  const recommendations = recommendModels(line);
  const recommended = recommendations[0];
  if (!recommended) throw new Error("No model meets the requested quality tier");

  const currentPerRequest = tokenCost(current, line.inputTokens, line.outputTokens);
  const recommendedPerRequest = tokenCost(
    recommended,
    line.inputTokens,
    line.outputTokens,
  );
  const currentCost = currentPerRequest * line.requestsPerMonth;
  const downgrade = Math.max(0, currentCost - recommendedPerRequest * line.requestsPerMonth);

  const postDowngradeCost = currentCost - downgrade;
  const cachedInputTokens = line.inputTokens * line.repeatedPrefixShare;
  const cacheUnitCost = recommended.cachedInputPerMillion;
  const caching =
    cacheUnitCost === undefined
      ? 0
      : Math.max(
          0,
          (recommended.inputPerMillion - cacheUnitCost) *
            cachedInputTokens *
            line.requestsPerMonth /
            1_000_000,
        );

  const afterCaching = postDowngradeCost - caching;
  const batch = batchSavings(recommended, line);

  const afterBatch = afterCaching - batch;
  const routingCandidate = recommendations.find(
    (model) => model.tier > recommended.tier && model.taskTiers[line.taskType] !== undefined,
  );
  const routing =
    routingCandidate && routingCandidate.tier >= 3
      ? Math.max(
          0,
          ROUTING_SHARE *
            (recommendedPerRequest - tokenCost(routingCandidate, line.inputTokens, line.outputTokens)) *
            line.requestsPerMonth,
        )
      : 0;

  const afterRouting = afterBatch - routing;
  const committed = afterRouting * COMMITTED_DISCOUNT;
  const optimizedCost = Math.max(0, afterRouting - committed);
  const leverSavings = {
    downgrade,
    caching,
    batch,
    routing,
    committed,
  };

  const reason =
    recommended.id === current.id
      ? `This workload already uses the least-cost model that meets its ${line.qualityRequirement} quality requirement.`
      : `${recommended.label} meets the ${line.taskType} quality tier at a lower published per-token price.`;

  return {
    input: line,
    currentCost,
    optimizedCost,
    savings: currentCost - optimizedCost,
    recommendedModel: recommended,
    alternatives: recommendations.slice(1, 4),
    leverSavings,
    reason,
  };
}

export function calculateReport(lines: WorkloadLine[]): CostReport {
  const results = lines.map(calculateLine);
  const sum = (key: keyof LeverSavings) =>
    roundMoney(results.reduce((total, line) => total + line.leverSavings[key], 0));

  const currentMonthlyCost = roundMoney(
    results.reduce((total, line) => total + line.currentCost, 0),
  );
  const optimizedMonthlyCost = roundMoney(
    results.reduce((total, line) => total + line.optimizedCost, 0),
  );
  const monthlySavings = roundMoney(currentMonthlyCost - optimizedMonthlyCost);

  return {
    lines: results,
    currentMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings: roundMoney(monthlySavings * 12),
    leverSavings: {
      downgrade: sum("downgrade"),
      caching: sum("caching"),
      batch: sum("batch"),
      routing: sum("routing"),
      committed: sum("committed"),
    },
  };
}
