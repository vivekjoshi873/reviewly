import { CountUp } from "@/components/count-up";
import { EmptyState } from "@/components/empty-state";
import { OverviewCharts, Spark } from "@/components/overview-charts";
import { StatusPill } from "@/components/status-pill";
import { getStats, listReviews } from "@/lib/api";
import { deltaPct, duration, timeAgo, usd } from "@/lib/format";
import { apiHeaders, installationIdFromHeaders } from "@/lib/session";
import Link from "next/link";

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const sp = await searchParams;
  const days = Number(sp.days ?? 30);
  const headers = await apiHeaders();
  const installationId = installationIdFromHeaders(headers);
  const stats = await getStats(installationId, headers, days);
  const recent = await listReviews(installationId, headers, { limit: 6 });
  const windowCount = stats.reviews_window ?? stats.reviews;
  const prev = stats.reviews_prev ?? 0;
  const findings = Object.values(stats.findings_by_severity).reduce((a, b) => a + b, 0);
  const cards = [
    {
      label: "Reviews this week",
      value: windowCount,
      digits: 0,
      delta: deltaPct(windowCount, prev),
      spark: stats.sparkline_reviews ?? stats.trend.map((t) => t.reviews),
    },
    {
      label: "Findings",
      value: findings,
      digits: 0,
      delta: 0,
      spark: stats.sparkline_findings ?? stats.trend.map((t) => t.findings ?? 0),
    },
    {
      label: "Avg review time",
      value: stats.avg_latency_ms / 1000,
      digits: 1,
      suffix: "s",
      delta: 0,
      spark: stats.sparkline_latency ?? [stats.avg_latency_ms],
    },
    {
      label: "Hours saved (est.)",
      value: stats.est_hours_saved,
      digits: 1,
      delta: deltaPct(stats.est_hours_saved, stats.est_hours_saved_prev ?? 0),
      spark: stats.sparkline_hours ?? [stats.est_hours_saved],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-20 font-medium">Overview</h1>
          <p className="text-13 text-muted-foreground">Reviews, findings, cost, and latency for this installation.</p>
        </div>
        <div className="flex gap-1 rounded-md border border-border p-1 text-12">
          {[7, 30, 90].map((d) => (
            <Link
              key={d}
              href={`/overview?days=${d}`}
              className={`rounded px-2 py-1 ${days === d ? "bg-surface-2 text-primary" : "text-muted-foreground"}`}
            >
              {d}d
            </Link>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <article key={c.label} className="card p-4">
            <p className="text-12 text-muted-foreground">{c.label}</p>
            <p className="mt-2 text-28 font-medium tabular">
              <CountUp value={c.value} digits={c.digits} />
              {c.suffix ?? ""}
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-12 text-muted-foreground tabular">{c.delta >= 0 ? "+" : ""}{c.delta}% vs prior</span>
              <Spark values={c.spark} />
            </div>
          </article>
        ))}
      </div>
      <OverviewCharts stats={stats} />
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-4 lg:col-span-2">
          <h2 className="mb-3 text-13 font-medium">Recent reviews</h2>
          {recent.items.length === 0 ? (
            <EmptyState title="No reviews yet. Open a pull request on an installed repo." actionHref="/repos" actionLabel="Connect a repo" />
          ) : (
            <ul className="divide-y divide-border">
              {recent.items.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <Link href={`/reviews/${r.id}`} className="text-14 hover:text-primary">
                      {r.title || `PR #${r.pr_number}`}
                    </Link>
                    <p className="text-12 text-muted-foreground">
                      {r.repo} · {timeAgo(r.ended_at ?? r.started_at)}
                    </p>
                  </div>
                  <StatusPill status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-4">
          <h2 className="mb-3 text-13 font-medium">Cost and latency</h2>
          <dl className="grid grid-cols-2 gap-3 text-13">
            <div>
              <dt className="text-12 text-muted-foreground">Tokens</dt>
              <dd className="tabular">{(stats.tokens ?? 0).toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-12 text-muted-foreground">Spend</dt>
              <dd className="tabular">{usd(stats.cost_usd ?? 0)}</dd>
            </div>
            <div>
              <dt className="text-12 text-muted-foreground">p50</dt>
              <dd className="tabular">{duration(stats.p50_latency_ms ?? stats.avg_latency_ms)}</dd>
            </div>
            <div>
              <dt className="text-12 text-muted-foreground">p95</dt>
              <dd className="tabular">{duration(stats.p95_latency_ms ?? stats.avg_latency_ms)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
