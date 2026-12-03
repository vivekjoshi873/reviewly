import { z } from "zod";

export const repoSchema = z.object({
  id: z.number(),
  installation_id: z.number(),
  full_name: z.string(),
  enabled: z.boolean(),
  last_review_id: z.number().nullable().optional(),
  last_review_status: z.string().nullable().optional(),
  last_review_at: z.string().nullable().optional(),
  trend: z.array(z.number()).optional(),
});

export const findingSchema = z.object({
  id: z.number(),
  review_id: z.number().optional(),
  file: z.string(),
  line: z.number(),
  severity: z.string(),
  category: z.string(),
  title: z.string(),
  explanation: z.string(),
  suggested_fix: z.string(),
  confidence: z.number(),
  evidence_quote: z.string(),
  feedback: z.string().nullable().optional(),
});

export const stageSchema = z.object({
  id: z.string(),
  ms: z.number(),
  count: z.number(),
});

export const reviewSchema = z.object({
  id: z.number(),
  installation_id: z.number(),
  repository_id: z.number(),
  repo: z.string().default(""),
  pr_number: z.number().default(0),
  title: z.string().default(""),
  author: z.string().default(""),
  status: z.string(),
  head_sha: z.string(),
  model: z.string(),
  provider: z.string(),
  tokens_in: z.number(),
  tokens_out: z.number(),
  cost_usd: z.number(),
  latency_ms: z.number(),
  summary: z.string(),
  started_at: z.string().nullable().optional(),
  ended_at: z.string().nullable().optional(),
  findings_by_severity: z.record(z.number()).optional(),
  findings_count: z.number().optional(),
  stages: z.array(stageSchema).optional(),
  skipped_files: z.array(z.object({ path: z.string(), reason: z.string() })).optional(),
  findings: z.array(findingSchema).optional(),
});

export const reviewsPageSchema = z.object({
  items: z.array(reviewSchema),
  total: z.number(),
  limit: z.number().optional(),
  offset: z.number().optional(),
});

export const statsSchema = z.object({
  reviews: z.number(),
  reviews_window: z.number().optional(),
  reviews_prev: z.number().optional(),
  findings_by_severity: z.record(z.number()),
  top_categories: z.record(z.number()),
  avg_latency_ms: z.number(),
  p50_latency_ms: z.number().optional(),
  p95_latency_ms: z.number().optional(),
  est_hours_saved: z.number(),
  est_hours_saved_prev: z.number().optional(),
  cost_usd: z.number().optional(),
  tokens: z.number().optional(),
  days: z.number().optional(),
  trend: z.array(
    z.object({
      day: z.union([z.string(), z.number()]),
      reviews: z.number(),
      findings: z.number().optional(),
    }),
  ),
  sparkline_reviews: z.array(z.number()).optional(),
  sparkline_findings: z.array(z.number()).optional(),
  sparkline_latency: z.array(z.number()).optional(),
  sparkline_hours: z.array(z.number()).optional(),
});

export const settingsSchema = z.object({
  repository_id: z.number().optional(),
  ignore_paths: z.array(z.string()),
  severity_threshold: z.string(),
  categories: z.array(z.string()),
  team_rules: z.string(),
  fork_pr_policy: z.string().optional(),
  daily_budget_usd: z.number().optional(),
  usage_usd: z.number().optional(),
});

export type Repo = z.infer<typeof repoSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type Finding = z.infer<typeof findingSchema>;
export type Stats = z.infer<typeof statsSchema>;
export type Settings = z.infer<typeof settingsSchema>;
