import type { ModelDefinition, Provider } from "./types";

const tier = (value: 1 | 2 | 3 | 4) => ({
  chat: value,
  classification: value,
  summarization: value,
  code: value,
  rag: value,
  agentic: value,
});

export const MODELS: ModelDefinition[] = [
  {
    id: "gpt-6.3-astra", provider: "OpenAI", label: "GPT-6.3 Astra", tier: 1,
    inputPerMillion: 8, outputPerMillion: 40, cachedInputPerMillion: 0.4,
    batchInputPerMillion: 4, batchOutputPerMillion: 20, taskTiers: tier(1),
  },
  {
    id: "gpt-6.2-sol", provider: "OpenAI", label: "GPT-6.2 Sol", tier: 2,
    inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.1,
    batchInputPerMillion: 1, batchOutputPerMillion: 5, taskTiers: tier(2),
  },
  {
    id: "gpt-6-luna", provider: "OpenAI", label: "GPT-6 Luna", tier: 3,
    inputPerMillion: 0.1, outputPerMillion: 0.5, cachedInputPerMillion: 0.01,
    batchInputPerMillion: 0.05, batchOutputPerMillion: 0.25,
    taskTiers: { ...tier(3), agentic: 4 },
  },
  {
    id: "claude-opus-5.5", provider: "Anthropic", label: "Claude Opus 5.5", tier: 1,
    inputPerMillion: 4, outputPerMillion: 20, cachedInputPerMillion: 0.2,
    batchInputPerMillion: 2, batchOutputPerMillion: 10, taskTiers: tier(1),
  },
  {
    id: "claude-sonnet-5.5", provider: "Anthropic", label: "Claude Sonnet 5.5", tier: 2,
    inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.1,
    batchInputPerMillion: 1, batchOutputPerMillion: 5, taskTiers: tier(2),
  },
  {
    id: "claude-haiku-5.5", provider: "Anthropic", label: "Claude Haiku 5.5", tier: 3,
    inputPerMillion: 0.1, outputPerMillion: 0.5, cachedInputPerMillion: 0.01,
    batchInputPerMillion: 0.05, batchOutputPerMillion: 0.25,
    taskTiers: { ...tier(3), agentic: 4 },
  },
  {
    id: "gemini-4-carbon", provider: "Google", label: "Gemini 4 Carbon", tier: 1,
    inputPerMillion: 4, outputPerMillion: 20, cachedInputPerMillion: 0.2,
    batchInputPerMillion: 2, batchOutputPerMillion: 10, taskTiers: tier(1),
  },
  {
    id: "gemini-4-neon", provider: "Google", label: "Gemini 4 Neon", tier: 2,
    inputPerMillion: 3, outputPerMillion: 15, cachedInputPerMillion: 0.15,
    batchInputPerMillion: 1.5, batchOutputPerMillion: 7.5, taskTiers: tier(2),
  },
  {
    id: "gemini-4-hydrogen", provider: "Google", label: "Gemini 4 Hydrogen", tier: 3,
    inputPerMillion: 1.5, outputPerMillion: 7.5, cachedInputPerMillion: 0.075,
    batchInputPerMillion: 0.75, batchOutputPerMillion: 3.75,
    taskTiers: { ...tier(3), agentic: 4 },
  },
  {
    id: "mistral-large-4", provider: "Mistral", label: "Mistral Large 4", tier: 1,
    inputPerMillion: 0.7, outputPerMillion: 2.1, cachedInputPerMillion: 0.07,
    taskTiers: tier(1),
  },
  {
    id: "mistral-small-4", provider: "Mistral", label: "Mistral Small 4", tier: 2,
    inputPerMillion: 0.15, outputPerMillion: 0.6, taskTiers: tier(2),
  },
  {
    id: "ministral-3-3b", provider: "Mistral", label: "Ministral 3 (3B)", tier: 3,
    inputPerMillion: 0.1, outputPerMillion: 0.1,
    taskTiers: { ...tier(3), agentic: 4 },
  },
  {
    id: "deepseek-v4-pro", provider: "DeepSeek", label: "DeepSeek V4 Pro", tier: 1,
    inputPerMillion: 0.66, outputPerMillion: 1.98, cachedInputPerMillion: 0.022,
    taskTiers: tier(1),
  },
  {
    id: "deepseek-v4-flash", provider: "DeepSeek", label: "DeepSeek V4 Flash", tier: 2,
    inputPerMillion: 0.15, outputPerMillion: 0.6, cachedInputPerMillion: 0.003,
    taskTiers: tier(2),
  },
  {
    id: "deepseek-flash", provider: "DeepSeek", label: "DeepSeek Flash", tier: 3,
    inputPerMillion: 0.15, outputPerMillion: 0.6, cachedInputPerMillion: 0.003,
    taskTiers: { ...tier(3), agentic: 4 },
  },
  {
    id: "gpt-oss-120b", provider: "Groq", label: "GPT OSS 120B (Groq)", tier: 2,
    inputPerMillion: 0.33, outputPerMillion: 0.71, taskTiers: tier(2),
  },
  {
    id: "qwen3.8-27b", provider: "Groq", label: "Qwen3.8 27B (Groq)", tier: 2,
    inputPerMillion: 0.8, outputPerMillion: 4, taskTiers: tier(2),
  },
  {
    id: "gpt-oss-20b", provider: "Groq", label: "GPT OSS 20B (Groq)", tier: 3,
    inputPerMillion: 0.17, outputPerMillion: 0.36,
    taskTiers: { ...tier(3), agentic: 4 },
  },
];

export const providerModels = (provider: Provider) =>
  MODELS.filter((model) => model.provider === provider);

export const getModel = (id: string) =>
  MODELS.find((model) => model.id === id);

export const qualityCeiling = (quality: "frontier" | "good" | "cheap") =>
  quality === "frontier" ? 1 : quality === "good" ? 2 : 4;

export const tierLabel = (tier: number) =>
  ["Frontier", "Advanced", "Balanced", "Compact"][tier - 1] ?? "Unknown";
