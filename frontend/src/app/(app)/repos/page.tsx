import { EmptyState } from "@/components/empty-state";
import { RepoToggle } from "@/components/repo-toggle";
import { Spark } from "@/components/overview-charts";
import { StatusPill } from "@/components/status-pill";
import { listRepos } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { apiHeaders, installUrl } from "@/lib/session";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function ReposPage() {
  const headers = await apiHeaders();
  const repos = await listRepos(headers);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-20 font-medium">Repos</h1>
          <p className="text-13 text-muted-foreground">Installations this dashboard can see.</p>
        </div>
        <Button asChild>
          <a href={installUrl()} rel="noopener noreferrer">
            Add repositories
          </a>
        </Button>
      </div>
      {repos.length === 0 ? (
        <EmptyState title="No repositories yet. Install the GitHub App on a repo you own." actionHref={installUrl()} actionLabel="Install on GitHub" />
      ) : (
        <ul className="grid gap-3">
          {repos.map((r) => (
            <li key={r.id}>
            <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="text-14">{r.full_name}</p>
                <p className="text-12 text-muted-foreground">
                  {r.last_review_at ? (
                    <>
                      Last review {timeAgo(r.last_review_at)}
                      {r.last_review_status ? (
                        <span className="ml-2 inline-block">
                          <StatusPill status={r.last_review_status} />
                        </span>
                      ) : null}
                    </>
                  ) : (
                    "No reviews yet"
                  )}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Spark values={r.trend ?? [0]} />
                {r.last_review_id ? (
                  <Link href={`/reviews/${r.last_review_id}`} className="text-13 text-primary">
                    Open
                  </Link>
                ) : null}
                <RepoToggle
                  repoId={r.id}
                  installationId={r.installation_id}
                  initial={r.enabled}
                  headers={headers}
                />
              </div>
            </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
