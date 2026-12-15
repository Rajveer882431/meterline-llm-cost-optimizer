import { z } from "zod";
import { providers, qualityRequirements, taskTypes } from "./types";

export const workloadSchema = z.object({
  id: z.string().min(1),
  provider: z.enum(providers),
  model: z.string().min(1).max(80),
  requestsPerMonth: z.number().int().positive().max(100_000_000),
  inputTokens: z.number().int().positive().max(1_000_000),
  outputTokens: z.number().int().positive().max(1_000_000),
  taskType: z.enum(taskTypes),
  qualityRequirement: z.enum(qualityRequirements),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
});

export const workloadListSchema = z.array(workloadSchema).min(1).max(10);

export const intakeLineSchema = workloadSchema.omit({ id: true }).extend({
  inferredFields: z.array(z.string()).max(10),
});

export const intakeResponseSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(10),
  confidence: z.number().min(0).max(1),
});

export const leadSchema = z.object({
  reportId: z.string().uuid(),
  email: z.string().email().max(254),
  company: z.string().max(120).optional(),
  role: z.string().max(120).optional(),
  spendBand: z.enum(["under-1k", "1k-10k", "10k-100k", "over-100k"]).optional(),
  consent: z.literal(true),
});
