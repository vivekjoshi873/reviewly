import { Nav, Empty, StatusPill } from "@/components/ui";
import { listReviews, sessionHeaders } from "@/lib/api";
import Link from "next/link";

export default async function ReviewsPage() {
  const reviews = await listReviews(1, sessionHeaders(1, [1]));
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Review history</h1>
        {reviews.length === 0 ? (
          <div className="mt-6">
            <Empty title="No review runs" body="Open a pull request on a connected repository." />
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="py-2">PR</th>
                  <th>Repo</th>
                  <th>Status</th>
                  <th>Model</th>
                  <th>Latency</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id} className="border-b border-line">
                    <td className="py-3">
                      <Link className="text-accent underline" href={`/reviews/${r.id}`}>
                        {r.title}
                      </Link>
                    </td>
                    <td>{r.repo ?? r.repository_id}</td>
                    <td>
                      <StatusPill status={r.status} />
                    </td>
                    <td className="font-mono text-xs">
                      {r.provider}/{r.model}
                    </td>
                    <td>{r.latency_ms} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
