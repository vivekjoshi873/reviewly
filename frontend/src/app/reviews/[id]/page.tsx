import { Card, Empty, Nav, SeverityBadge } from "@/components/ui";
import { getReview, sessionHeaders } from "@/lib/api";
import { FeedbackButtons } from "@/components/feedback";

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const review = await getReview(Number(id), sessionHeaders(1, [1]));
  const findings = review.findings ?? [];
  const grouped = new Map<string, typeof findings>();
  for (const f of findings) {
    const list = grouped.get(f.file) ?? [];
    list.push(f);
    grouped.set(f.file, list);
  }
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-sm text-muted">
          {review.provider}/{review.model} · {review.tokens_in}+{review.tokens_out} tokens · $
          {review.cost_usd} · {review.latency_ms} ms
        </p>
        <h1 className="mt-1 text-2xl font-semibold">{review.title ?? `Review ${review.id}`}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">{review.summary}</p>
        {findings.length === 0 ? (
          <div className="mt-6">
            <Empty title="No findings posted" body="This diff was quiet. That is the intended result." />
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {[...grouped.entries()].map(([file, items]) => (
              <section key={file}>
                <h2 className="font-mono text-sm">{file}</h2>
                <div className="mt-2 space-y-3">
                  {items.map((f) => (
                    <Card key={f.id}>
                      <div className="flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={f.severity} />
                        <span className="text-sm font-medium">{f.title}</span>
                        <span className="text-xs text-muted">line {f.line}</span>
                        <span className="text-xs text-muted">confidence {f.confidence}</span>
                      </div>
                      <pre className="mt-3 overflow-x-auto rounded-md bg-zinc-950 p-3 font-mono text-xs text-zinc-50">
                        {f.evidence_quote}
                      </pre>
                      <p className="mt-3 text-sm">{f.explanation}</p>
                      {f.suggested_fix ? (
                        <p className="mt-2 font-mono text-xs text-muted">Fix: {f.suggested_fix}</p>
                      ) : null}
                      <FeedbackButtons id={f.id} />
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
