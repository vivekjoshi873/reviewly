import { Nav, Card, Empty, StatusPill } from "@/components/ui";
import { listRepos, sessionHeaders } from "@/lib/api";
import { RepoToggle } from "@/components/repo-toggle";

export default async function ReposPage() {
  const repos = await listRepos(sessionHeaders(1, [1]));
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Repositories</h1>
        {repos.length === 0 ? (
          <div className="mt-6">
            <Empty title="No installations" body="Install the GitHub App on a repository you own." />
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {repos.map((repo) => (
              <Card key={repo.id} className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{repo.full_name}</p>
                  <p className="text-xs text-muted">
                    Last review {repo.last_review ? new Date(repo.last_review).toUTCString() : "never"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill status={repo.enabled ? "enabled" : "paused"} />
                  <RepoToggle id={repo.id} enabled={repo.enabled} />
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
