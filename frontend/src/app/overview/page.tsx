import { Nav, Card, Empty } from "@/components/ui";
import { getStats, sessionHeaders } from "@/lib/api";
import { OverviewCharts } from "@/components/overview-charts";

export default async function OverviewPage() {
  const stats = await getStats(1, sessionHeaders(1, [1]));
  const totalFindings =
    (stats.findings_by_severity.critical ?? 0) +
    (stats.findings_by_severity.warning ?? 0) +
    (stats.findings_by_severity.suggestion ?? 0);
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Overview</h1>
        {stats.reviews === 0 ? (
          <div className="mt-6">
            <Empty title="No reviews yet" body="Install the GitHub App and open a pull request." />
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <p className="text-sm text-muted">Reviews this week</p>
                <p className="mt-1 text-2xl font-semibold">{stats.reviews}</p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Findings</p>
                <p className="mt-1 text-2xl font-semibold">{totalFindings}</p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Avg review time</p>
                <p className="mt-1 text-2xl font-semibold">{stats.avg_latency_ms} ms</p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Est. hours saved</p>
                <p className="mt-1 text-2xl font-semibold">{stats.est_hours_saved}</p>
              </Card>
            </div>
            <OverviewCharts stats={stats} />
          </>
        )}
      </main>
    </>
  );
}
