import seed from "@/data/seed.json";
import { sanitizeText } from "@/lib/sanitize";

export type Repo = (typeof seed.repos)[number];
export type Review = (typeof seed.reviews)[number];
export type Finding = (typeof seed.findings)[number];
export type Stats = typeof seed.stats;

const API = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

type HeadersInit = Record<string, string>;

async function backend<T>(path: string, headers: HeadersInit, fallback: T): Promise<T> {
  if (!API) return fallback;
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { ...headers, Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403 || res.status === 404) {
        throw Object.assign(new Error("forbidden"), { status: res.status });
      }
      return fallback;
    }
    return (await res.json()) as T;
  } catch (err) {
    if ((err as { status?: number }).status) throw err;
    return fallback;
  }
}

export async function listRepos(headers: HeadersInit): Promise<Repo[]> {
  return backend("/api/repos", headers, seed.repos);
}

export async function listReviews(installationId: number, headers: HeadersInit): Promise<Review[]> {
  return backend(`/api/reviews?installation_id=${installationId}`, headers, seed.reviews);
}

export async function getReview(id: number, headers: HeadersInit) {
  const review = seed.reviews.find((r) => r.id === id) ?? seed.reviews[0];
  const findings = seed.findings
    .filter((f) => f.review_id === review.id)
    .map((f) => ({
      ...f,
      title: sanitizeText(f.title),
      explanation: sanitizeText(f.explanation),
      suggested_fix: sanitizeText(f.suggested_fix),
      evidence_quote: sanitizeText(f.evidence_quote),
    }));
  const data = await backend<Review & { findings?: Finding[] }>(`/api/reviews/${id}`, headers, {
    ...review,
    findings,
  });
  const list = (data.findings ?? findings).map((f) => ({
    ...f,
    title: sanitizeText(f.title),
    explanation: sanitizeText(f.explanation),
    suggested_fix: sanitizeText(f.suggested_fix),
    evidence_quote: sanitizeText(f.evidence_quote),
  }));
  return { ...data, findings: list };
}

export async function getStats(installationId: number, headers: HeadersInit): Promise<Stats> {
  return backend(`/api/stats?installation_id=${installationId}`, headers, seed.stats);
}

export async function getSettings() {
  return seed.settings;
}

export function sessionHeaders(githubId: number, installations: number[]): HeadersInit {
  return {
    "X-Github-Id": String(githubId),
    "X-Installations": installations.join(","),
  };
}
