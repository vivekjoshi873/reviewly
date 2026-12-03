import seed from "@/data/seed.json";
import { sanitizeText } from "@/lib/sanitize";
import { z } from "zod";
import {
  findingSchema,
  repoSchema,
  reviewSchema,
  reviewsPageSchema,
  settingsSchema,
  statsSchema,
  type Finding,
  type Repo,
  type Review,
  type Settings,
  type Stats,
} from "@/lib/schemas";

const API = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
const USE_SEED = process.env.NEXT_PUBLIC_USE_SEED === "true";

export type HeadersInit = Record<string, string>;

function parse<T>(schema: { parse: (v: unknown) => T }, data: unknown, label: string): T {
  try {
    return schema.parse(data);
  } catch {
    throw new Error(`schema mismatch: ${label}`);
  }
}

function apiRoot(): string {
  if (USE_SEED) return "";
  if (typeof window !== "undefined") return "/api/backend";
  return API;
}

async function backend<T>(path: string, headers: HeadersInit, init?: RequestInit): Promise<T | null> {
  if (USE_SEED) return null;
  const root = apiRoot();
  if (!root) {
    throw Object.assign(new Error("API_BASE_URL is not set"), { status: 503 });
  }
  const res = await fetch(`${root}${path}`, {
    ...init,
    headers: { ...headers, Accept: "application/json", ...(init?.headers as Record<string, string>) },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403 || res.status === 404) {
    throw Object.assign(new Error("forbidden"), { status: res.status });
  }
  if (!res.ok) throw Object.assign(new Error("request failed"), { status: res.status });
  return (await res.json()) as T;
}

function cleanFinding(f: Finding): Finding {
  return {
    ...f,
    title: sanitizeText(f.title),
    explanation: sanitizeText(f.explanation),
    suggested_fix: sanitizeText(f.suggested_fix),
    evidence_quote: sanitizeText(f.evidence_quote),
    file: sanitizeText(f.file),
  };
}

export async function listInstallations(headers: HeadersInit): Promise<{ id: number; account_login: string }[]> {
  const live = await backend<unknown>("/api/installations", headers);
  if (live) {
    return parse(
      z.array(z.object({ id: z.number(), account_login: z.string() })),
      live,
      "installations",
    );
  }
  return [{ id: 1, account_login: "demo" }];
}

export async function listRepos(headers: HeadersInit): Promise<Repo[]> {
  const live = await backend<unknown>("/api/repos", headers);
  if (live) return parse(repoSchema.array(), live, "repos");
  return parse(repoSchema.array(), seed.repos, "seed.repos");
}

export async function listReviews(
  installationId: number,
  headers: HeadersInit,
  opts: { limit?: number; offset?: number; status?: string; repository_id?: number; q?: string } = {},
): Promise<{ items: Review[]; total: number }> {
  const params = new URLSearchParams({ installation_id: String(installationId) });
  if (opts.limit) params.set("limit", String(opts.limit));
  if (opts.offset) params.set("offset", String(opts.offset));
  if (opts.status) params.set("status", opts.status);
  if (opts.repository_id) params.set("repository_id", String(opts.repository_id));
  const live = await backend<unknown>(`/api/reviews?${params}`, headers);
  if (live) {
    if (Array.isArray(live)) {
      const items = parse(reviewSchema.array(), live, "reviews[]");
      return { items, total: items.length };
    }
    return parse(reviewsPageSchema, live, "reviews");
  }
  let items = parse(reviewSchema.array(), seed.reviews, "seed.reviews");
  if (opts.status) items = items.filter((r) => r.status === opts.status);
  if (opts.repository_id) items = items.filter((r) => r.repository_id === opts.repository_id);
  if (opts.q) {
    const q = opts.q.toLowerCase();
    items = items.filter(
      (r) => r.title.toLowerCase().includes(q) || r.repo.toLowerCase().includes(q) || r.author.toLowerCase().includes(q),
    );
  }
  const offset = opts.offset ?? 0;
  const limit = opts.limit ?? 50;
  return { items: items.slice(offset, offset + limit), total: items.length };
}

export async function getReview(id: number, headers: HeadersInit): Promise<Review> {
  const live = await backend<unknown>(`/api/reviews/${id}`, headers);
  const seedReview = seed.reviews.find((r) => r.id === id);
  if (!live && !seedReview) {
    throw Object.assign(new Error("not found"), { status: 404 });
  }
  const seedFindings = seed.findings.filter((f) => f.review_id === (seedReview?.id ?? id));
  const raw = live ?? { ...seedReview, findings: seedFindings };
  const data = parse(reviewSchema, raw, "review");
  data.findings = (data.findings ?? []).map((f) => parse(findingSchema, f, "finding")).map(cleanFinding);
  data.summary = sanitizeText(data.summary);
  data.title = sanitizeText(data.title);
  return data;
}

export async function getStats(installationId: number, headers: HeadersInit, days = 30): Promise<Stats> {
  const live = await backend<unknown>(`/api/stats?installation_id=${installationId}&days=${days}`, headers);
  return parse(statsSchema, live ?? seed.stats, "stats");
}

export async function getSettings(repoId: number, installationId: number, headers: HeadersInit): Promise<Settings> {
  const live = await backend<unknown>(
    `/api/repos/${repoId}/settings?installation_id=${installationId}`,
    headers,
  );
  return parse(settingsSchema, live ?? seed.settings, "settings");
}

export async function toggleRepo(
  repoId: number,
  installationId: number,
  enabled: boolean,
  headers: HeadersInit,
): Promise<{ id: number; enabled: boolean }> {
  const live = await backend<{ id: number; enabled: boolean }>(`/api/repos/${repoId}`, headers, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled, installation_id: installationId }),
  });
  return live ?? { id: repoId, enabled };
}

export async function sendFeedback(
  findingId: number,
  installationId: number,
  value: "up" | "down",
  headers: HeadersInit,
): Promise<{ id: number; feedback: string }> {
  const live = await backend<{ id: number; feedback: string }>(`/api/findings/${findingId}/feedback`, headers, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value, installation_id: installationId }),
  });
  return live ?? { id: findingId, feedback: value };
}

export async function saveSettings(repoId: number, body: Settings & { installation_id: number }, headers: HeadersInit) {
  const live = await backend(`/api/repos/${repoId}/settings`, headers, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      installation_id: body.installation_id,
      ignore_paths: body.ignore_paths,
      severity_threshold: body.severity_threshold,
      categories: body.categories,
      team_rules: body.team_rules,
    }),
  });
  return live ?? { ok: true };
}

export async function purgeInstallation(installationId: number, headers: HeadersInit) {
  const live = await backend(`/api/installations/${installationId}/purge`, headers, { method: "POST" });
  return live ?? { ok: true };
}

export function sessionHeaders(githubId: number, installations: number[]): HeadersInit {
  return {
    "X-Github-Id": String(githubId),
    "X-Installations": installations.join(","),
  };
}

export function useSeedMode() {
  return USE_SEED;
}
