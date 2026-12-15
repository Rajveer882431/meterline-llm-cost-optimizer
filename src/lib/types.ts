export const providers = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq",
] as const;

export const taskTypes = [
  "chat",
  "classification",
  "summarization",
  "code",
  "rag",
  "agentic",
] as const;

export const qualityRequirements = [
  "frontier",
  "good",
  "cheap",
] as const;

export type Provider = (typeof providers)[number];
export type TaskType = (typeof taskTypes)[number];
export type QualityRequirement = (typeof qualityRequirements)[number];

export interface WorkloadLine {
  id: string;
  provider: Provider;
  model: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
}

export interface ModelDefinition {
  id: string;
  provider: Provider;
  label: string;
  tier: 1 | 2 | 3 | 4;
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion?: number;
  batchInputPerMillion?: number;
  batchOutputPerMillion?: number;
  taskTiers: Partial<Record<TaskType, number>>;
}

export interface LeverSavings {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committed: number;
}

export interface LineResult {
  input: WorkloadLine;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  recommendedModel: ModelDefinition;
  alternatives: ModelDefinition[];
  leverSavings: LeverSavings;
  reason: string;
}

export interface CostReport {
  lines: LineResult[];
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  leverSavings: LeverSavings;
}
