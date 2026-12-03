import { CodeBlock, DiffBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { EmptyState } from "@/components/empty-state";
import { FeedbackButtons } from "@/components/feedback-buttons";
import { RadarMark } from "@/components/radar-mark";
import { SeverityBadge, StatusPill } from "@/components/status-pill";
import { getReview } from "@/lib/api";
import { duration, shortSha, usd } from "@/lib/format";
import { apiHeaders } from "@/lib/session";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numeric = Number(id);
  if (!numeric) notFound();
  const headers = await apiHeaders();
  let review;
  try {
    review = await getReview(numeric, headers);
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status === 403) {
      return (
        <p className="text-14">
          You do not have access to this review.{" "}
          <Link href="/unauthorized" className="text-primary">
            Details
          </Link>
        </p>
      );
    }
    notFound();
  }

  const findings = review.findings ?? [];
  const files = [...new Set(findings.map((f) => f.file))];
  const github = review.repo ? `https://github.com/${review.repo}/pull/${review.pr_number}` : "";
  const crit = findings.filter((f) => f.severity === "critical").length;
  const warn = findings.filter((f) => f.severity === "warning").length;

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-12 text-muted-foreground">
              {review.repo} · PR #{review.pr_number}
            </p>
            <h1 className="text-28 font-medium">{review.title || "Review"}</h1>
          </div>
          <StatusPill status={review.status} />
        </div>
        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-13 text-muted-foreground">
          <div>
            <dt className="sr-only">Commit</dt>
            <dd className="font-mono">{shortSha(review.head_sha)}</dd>
          </div>
          <div>
            Duration <span className="tabular text-foreground">{duration(review.latency_ms)}</span>
          </div>
          <div>
            {review.provider} / {review.model || "—"}
          </div>
          <div className="tabular">
            {review.tokens_in + review.tokens_out} tokens · {usd(review.cost_usd)}
          </div>
          {github ? (
            <a
              href={github}
              rel="noopener noreferrer"
              target="_blank"
              className="inline-flex items-center gap-1 text-primary"
            >
              Open on GitHub <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          ) : null}
        </dl>
      </header>

      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-12 text-muted-foreground">
          <RadarMark className="h-4 w-4 text-primary" />
          Walkthrough
        </div>
        <div className="p-4 text-14">
          {findings.length ? (
            <p>
              <span className="text-primary">{crit} critical</span>
              {warn ? <span className="text-muted-foreground"> · {warn} warning</span> : null} to check on added lines.
              Inline notes match the GitHub COMMENT review.
            </p>
          ) : (
            <p className="text-muted-foreground">Looks good — no findings on added lines.</p>
          )}
          {review.summary ? (
            <p className="mt-3 whitespace-pre-wrap text-13 text-muted-foreground">{review.summary}</p>
          ) : null}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-xl border border-border bg-card p-3">
          <h2 className="mb-2 text-12 text-muted-foreground">Files changed</h2>
          <ul className="space-y-1 text-13">
            {files.map((file) => (
              <li key={file}>
                <a href={`#file-${file}`} className="flex justify-between gap-2">
                  <span className="truncate font-mono text-12">{file}</span>
                  <span className="tabular text-muted-foreground">{findings.filter((f) => f.file === file).length}</span>
                </a>
              </li>
            ))}
            {files.length === 0 ? <li className="text-muted-foreground">No findings</li> : null}
          </ul>
        </aside>
        <div className="space-y-4">
          {findings.length === 0 ? (
            <EmptyState title="This review posted no findings." actionHref="/reviews" actionLabel="Back to history" />
          ) : (
            files.map((file) => (
              <section key={file} id={`file-${file}`} className="overflow-hidden rounded-xl border border-border bg-card">
                <h3 className="border-b border-border px-4 py-2 font-mono text-13">{file}</h3>
                <div className="space-y-4 p-4">
                  {findings
                    .filter((f) => f.file === file)
                    .map((f) => (
                      <article key={f.id} className="space-y-3 rounded-lg border border-border p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <SeverityBadge severity={f.severity} />
                            <span className="text-12 text-muted-foreground">{f.category}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-24" aria-label={`Confidence ${Math.round(f.confidence * 100)} percent`}>
                              <div className="h-1 rounded bg-muted">
                                <div
                                  className="h-1 rounded bg-primary"
                                  style={{ width: `${Math.round(f.confidence * 100)}%` }}
                                />
                              </div>
                            </div>
                            <FeedbackButtons
                              findingId={f.id}
                              installationId={review.installation_id}
                              initial={f.feedback}
                              headers={headers}
                            />
                          </div>
                        </div>
                        <h4 className="text-16 font-medium">{f.title}</h4>
                        <p className="text-14 text-muted-foreground">{f.explanation}</p>
                        <CodeBlock code={f.evidence_quote} highlight={1} />
                        <DiffBlock before={f.evidence_quote} after={f.suggested_fix} />
                        <div className="flex justify-end">
                          <CopyButton text={f.suggested_fix} />
                        </div>
                      </article>
                    ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
