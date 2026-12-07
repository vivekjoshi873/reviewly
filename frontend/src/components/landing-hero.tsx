"use client";

import Link from "next/link";
import { PrCommentCard } from "@/components/pr-comment-card";
import { RadarMark } from "@/components/radar-mark";
import { SpotlightCard } from "@/components/bits/spotlight-card";
const installRaw = (process.env.NEXT_PUBLIC_GITHUB_APP_INSTALL_URL ?? "").trim();
const installUrl =
  installRaw.startsWith("http://") || installRaw.startsWith("https://")
    ? installRaw
    : "https://github.com/settings/apps";

const STEPS = [
  ["Diff in", "HMAC-verified pull_request events. Drafts, bots, and closed PRs are skipped."],
  ["Checked", "Secrets redacted. Findings must quote an added line or they are dropped."],
  ["Posted", "One COMMENT review. Silence if the code is fine."],
] as const;

export function LandingHero() {
  return (
    <>
      <section className="relative overflow-hidden px-4 py-20">
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="font-display text-40 md:text-56">
              Review that stays quiet until the diff is wrong.
            </h1>
            <p className="mt-4 max-w-md text-16 text-muted-foreground">
              A GitHub App that reads the pull request diff, redacts secrets, and posts at most ten comments that quote a real added line.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={installUrl} target="_blank" rel="noopener noreferrer" className="rounded-md bg-primary px-4 py-2 text-14 font-medium text-primary-foreground">
                Install on GitHub
              </a>
              <Link href="/login" className="rounded-md border border-border bg-surface/70 px-4 py-2 text-14 backdrop-blur">
                Sign in to dashboard
              </Link>
            </div>
          </div>
          <div className="flex flex-col items-center gap-8">
            <RadarMark className="h-16 w-16 text-primary" />
            <PrCommentCard />
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-3">
        {STEPS.map(([t, b], i) => (
          <SpotlightCard key={t} className="p-5">
            <p className="font-mono text-12 text-primary tabular">0{i + 1}</p>
            <h2 className="mt-2 text-16 font-medium">{t}</h2>
            <p className="mt-2 text-14 text-muted-foreground">{b}</p>
          </SpotlightCard>
        ))}
      </section>
    </>
  );
}
