import { auth } from "@/auth";
import { sessionHeaders, type HeadersInit } from "@/lib/api";

export async function apiHeaders(): Promise<HeadersInit> {
  if (process.env.NEXT_PUBLIC_USE_SEED === "true") {
    return sessionHeaders(1, [1]);
  }
  const session = await auth();
  const githubId = session?.user?.githubId || Number(process.env.DASHBOARD_GITHUB_ID || 0);
  const fromSession = session?.user?.installations ?? [];
  const fromEnv = (process.env.DASHBOARD_INSTALLATION_IDS ?? "1")
    .split(",")
    .map((s) => Number(s.trim()))
    .filter(Boolean);
  const installations = fromSession.length ? fromSession : fromEnv.length ? fromEnv : [1];
  const headers = sessionHeaders(githubId, installations);
  const secret = process.env.DASHBOARD_API_SECRET;
  if (secret) headers.Authorization = `Bearer ${secret}`;
  return headers;
}

export function installationIdFromHeaders(headers: HeadersInit): number {
  const raw = headers["X-Installations"] ?? "1";
  return Number(String(raw).split(",")[0]) || 1;
}

export function installUrl() {
  const raw = (process.env.NEXT_PUBLIC_GITHUB_APP_INSTALL_URL ?? "").trim();
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return "https://github.com/settings/apps";
}
