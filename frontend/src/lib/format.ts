export function timeAgo(iso?: string | null) {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const delta = Date.now() - then;
  const min = Math.round(delta / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  return `${day}d ago`;
}

export function usd(n: number) {
  return `$${n.toFixed(n < 0.01 ? 4 : 2)}`;
}

export function duration(ms: number) {
  if (!ms) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function shortSha(sha: string) {
  return sha.slice(0, 7);
}

export function deltaPct(current: number, prev: number) {
  if (!prev) return current ? 100 : 0;
  return Math.round(((current - prev) / prev) * 100);
}
