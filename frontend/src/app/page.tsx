import { Nav } from "@/components/ui";
import Link from "next/link";

export default function LandingPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-sm text-muted">GitHub App</p>
        <h1 className="mt-2 max-w-2xl text-4xl font-semibold tracking-tight">
          Precise review comments on the lines that changed. Quiet when the code is fine.
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          ReviewRadar reads the PR diff, redacts secrets, asks a model for findings, and posts at
          most ten inline comments that quote a real added line.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white"
          >
            Install on GitHub
          </Link>
          <Link href="/overview" className="rounded-md border border-line px-4 py-2 text-sm">
            View demo
          </Link>
        </div>
        <section className="mt-16 grid gap-4 md:grid-cols-3">
          {[
            ["Webhook", "HMAC-verified pull_request events enqueue a worker."],
            ["Review", "Findings are validated against the parsed diff before posting."],
            ["Dashboard", "History, severity mix, cost and latency — not a second GitHub."],
          ].map(([t, b]) => (
            <div key={t} className="rounded-lg border border-line bg-card p-4">
              <h2 className="font-medium">{t}</h2>
              <p className="mt-2 text-sm text-muted">{b}</p>
            </div>
          ))}
        </section>
        <section className="mt-12 rounded-lg border border-line bg-card p-4">
          <h2 className="font-medium">What is sent to the LLM provider</h2>
          <p className="mt-2 text-sm text-muted">
            A redacted unified diff, the PR title and body, optional team rules, and (later) static
            analysis JSON. Secrets are stripped first. The model has no tools and cannot act on
            GitHub.
          </p>
        </section>
      </main>
    </>
  );
}
