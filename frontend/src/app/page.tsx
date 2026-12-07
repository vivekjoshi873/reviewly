import { existsSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  GitPullRequest,
  Shield,
  Volume2,
  MessageSquare,
  Wallet,
  GitFork,
  Sparkles,
  Database,
  Ban,
} from "lucide-react";
import benchmark from "@/data/benchmark.json";
import { installUrl } from "@/lib/session";
import { MarketingFooter, MarketingHeader } from "@/components/landing/marketing-chrome";
import { JsonLd } from "@/components/landing/json-ld";
import { YmlSample } from "@/components/landing/yml-sample";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Marquee } from "@/components/magicui/marquee";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { ShineBorder } from "@/components/magicui/shine-border";
import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern";
import { BentoCard, BentoGrid } from "@/components/magicui/bento-grid";
import { BorderBeam } from "@/components/magicui/border-beam";
import { Terminal } from "@/components/magicui/terminal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { RadarMark } from "@/components/radar-mark";
import { SeverityBadge } from "@/components/status-pill";
import { HowItWorks } from "@/components/landing/how-it-works";
import { NoisyCompare } from "@/components/landing/noisy-compare";
import { PrReviewLoop } from "@/components/landing/pr-review-loop";
import { SignalFunnel } from "@/components/landing/signal-funnel";
import { BenchChart, DashboardPreview } from "@/components/landing/lazy";

const STACK = ["GitHub", "Python 3.11", "FastAPI", "PostgreSQL", "Redis", "Next.js 15"];
const GITHUB = "https://github.com";

export default async function LandingPage() {
  const install = installUrl();
  const github = process.env.NEXT_PUBLIC_GITHUB_REPO_URL ?? GITHUB;
  const hasScreenshots = existsSync(path.join(process.cwd(), "public", "screens", "overview-dark.png"));

  return (
    <div className="min-h-screen bg-background">
      <JsonLd />
      <MarketingHeader githubHref={github} installHref={install} />
      <main id="content">
        <section className="relative overflow-hidden px-4 pb-20 pt-16 md:pt-24">
          <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden>
            <div className="aurora absolute inset-0" />
            <RadarMark className="absolute -right-8 top-8 h-72 w-72 text-primary opacity-30" sweep />
          </div>
          <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-2">
            <BlurFade>
              <p className="text-12 font-medium uppercase tracking-[0.18em] text-primary">GitHub App · comment-only</p>
              <h1 className="mt-4 max-w-xl font-display text-40 tracking-tight md:text-56 lg:text-[72px] lg:leading-[1.02]">
                Reviews that stay quiet until a real added line is wrong.
              </h1>
              <p className="mt-4 max-w-md text-16 text-muted-foreground">
                ReviewRadar reads the pull request diff, redacts secrets, and posts at most ten comments that quote an
                added line.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <a href={install} target="_blank" rel="noopener noreferrer">
                    Install on GitHub
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/login">Log in</Link>
                </Button>
              </div>
              <ul className="mt-6 flex flex-wrap gap-2 text-12 text-muted-foreground">
                {["Open source", "Works with GitHub", "Private by design"].map((t) => (
                  <li key={t} className="rounded-full border border-border px-3 py-1">
                    {t}
                  </li>
                ))}
              </ul>
            </BlurFade>
            <BlurFade delay={0.1}>
              <ShineBorder>
                <PrReviewLoop />
              </ShineBorder>
            </BlurFade>
          </div>
        </section>

        <section aria-label="Stack" className="border-y border-border py-6">
          <Marquee>
            {STACK.map((s) => (
              <span key={s} className="rounded-md border border-border px-4 py-2 text-13 text-muted-foreground">
                {s}
              </span>
            ))}
          </Marquee>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-16 md:py-28 lg:py-32">
          <BlurFade>
            <h2 className="font-display text-28 md:text-40">Noisy bots train people to skip comments.</h2>
            <p className="mt-3 max-w-xl text-16 text-muted-foreground">
              ReviewRadar is built for precision over volume. Cap is ten comments. Silence if the added lines look fine.
            </p>
          </BlurFade>
          <SignalFunnel />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              [Volume2, "Alert fatigue", "Generic bots dump dozens of notes. Teams stop reading."],
              [GitPullRequest, "Missing evidence", "A comment that does not quote an added line is noise."],
              [Shield, "Untrusted PR text", "Diffs, titles, and bodies are attacker-controlled."],
            ].map(([Icon, t, b]) => (
              <BlurFade key={String(t)}>
                <article className="card h-full p-5 transition hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:hover:translate-y-0">
                  <Icon className="h-5 w-5 text-primary" aria-hidden />
                  <h3 className="mt-3 text-16 font-medium">{t as string}</h3>
                  <p className="mt-2 text-14 text-muted-foreground">{b as string}</p>
                </article>
              </BlurFade>
            ))}
          </div>
          <NoisyCompare />
        </section>

        <section id="how" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-16 md:py-28 lg:py-32">
          <h2 className="font-display text-28 md:text-40">How it works</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            HMAC webhook in, one COMMENT review out. The model never gets tools.
          </p>
          <div className="mt-10">
            <HowItWorks />
          </div>
        </section>

        <section id="features" className="mx-auto max-w-[1200px] scroll-mt-20 space-y-24 px-4 py-16 md:py-28 lg:py-32">
          <FeatureRow
            n="01"
            title="Quiet, evidence-based reviews"
            bullets={[
              "Severity badge, quoted added line, optional suggestion block.",
              "Comments only on validated added lines.",
              "PR title and body treated as untrusted.",
            ]}
          >
            <div className="overflow-hidden rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-12 text-muted-foreground">
                <RadarMark className="h-4 w-4 text-primary" /> reviewradar
              </div>
              <div className="mt-3 flex gap-2">
                <SeverityBadge severity="critical" />
                <span className="text-12 text-muted-foreground">security</span>
              </div>
              <p className="mt-2 text-14">SQL interpolation on an added line.</p>
              <blockquote className="mt-3 border-l-2 border-primary/50 pl-3 font-mono text-12 text-muted-foreground">
                cursor.execute(f&quot;SELECT * FROM u WHERE id=&#123;uid&#125;&quot;)
              </blockquote>
            </div>
          </FeatureRow>
          <FeatureRow
            n="02"
            title="Verification pass"
            reverse
            bullets={[
              "Candidates that cannot quote an added line are dropped.",
              "Eval harness records precision and recall on labeled diffs.",
              `This repo’s last fake-provider run: precision ${(benchmark.precision * 100).toFixed(0)}%, recall ${(benchmark.recall * 100).toFixed(0)}%.`,
            ]}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4 text-13">
                <p className="text-muted-foreground">Candidates</p>
                <p className="mt-1 font-mono text-20">demo data</p>
                <p className="mt-2 text-muted-foreground">Dropped if the quote is not on an added line. Count not in eval JSON.</p>
              </div>
              <div className="rounded-lg border border-primary/40 p-4 text-13">
                <p className="text-primary">Posted cap</p>
                <p className="mt-1 font-mono text-20">10</p>
                <p className="mt-2 text-muted-foreground">Hard cap in postprocess. Measured precision {(benchmark.precision * 100).toFixed(0)}%.</p>
              </div>
            </div>
          </FeatureRow>
          <div id="security" className="scroll-mt-20">
            <FeatureRow
              n="03"
              title="Safe by design"
              bullets={[
                "Secrets redacted before the LLM call.",
                "No PR code executed. Sandbox has no network.",
                "Output sanitized; no HTML or @mentions from the model.",
              ]}
            >
              <ol className="space-y-2 font-mono text-12">
                {["Untrusted PR content", "Redaction", "Sandbox (optional static)", "Validated findings"].map((s, i) => (
                  <li key={s} className="flex items-center gap-2 rounded-md border border-border px-3 py-2">
                    <span className="text-primary">{i + 1}</span> {s}
                  </li>
                ))}
              </ol>
            </FeatureRow>
          </div>
          <FeatureRow
            n="04"
            title="Dashboard after you sign in"
            reverse
            bullets={[
              "Overview, reviews, repos, and settings require GitHub OAuth.",
              "Queries are scoped to installation access.",
              "Preview uses this app’s overview layout, not another product.",
            ]}
          >
            <DashboardPreview hasScreenshots={hasScreenshots} />
          </FeatureRow>
          <FeatureRow
            n="05"
            title="Team rules from the base branch"
            bullets={[
              ".reviewradar.yml is read from the base branch only.",
              "Invalid YAML fails closed to defaults.",
              "Ignore globs are bounded.",
            ]}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <YmlSample />
              <div className="rounded-xl border border-border p-4 text-13">
                <p className="font-medium">Rendered</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
                  <li>Ignore dist/**</li>
                  <li>Threshold: warning</li>
                  <li>Rule: parameterized SQL</li>
                </ul>
              </div>
            </div>
          </FeatureRow>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-16 md:py-28 lg:py-32">
          <h2 className="font-display text-28">Controls</h2>
          <BentoGrid className="mt-8">
            <BentoCard
              icon={<Wallet className="h-4 w-4" aria-hidden />}
              name="Cost and latency"
              description={`Last fake-provider eval: $${Number(benchmark.cost_usd).toFixed(4)}, ${benchmark.latency_ms} ms.`}
            />
            <BentoCard
              icon={<Ban className="h-4 w-4" aria-hidden />}
              name="Budgets and kill switch"
              description="DAILY_BUDGET_USD, GLOBAL_BUDGET_USD, KILL_SWITCH stop spend without a merge block."
            />
            <BentoCard
              icon={<GitFork className="h-4 w-4" aria-hidden />}
              name="Fork PRs"
              description="Skipped by default (REVIEW_FORKS). Forks are untrusted input."
            />
            <BentoCard
              icon={<Sparkles className="h-4 w-4" aria-hidden />}
              name="Suggestion blocks"
              description="Single-line fixes as GitHub suggestion fences the author can apply."
            />
            <BentoCard
              icon={<MessageSquare className="h-4 w-4" aria-hidden />}
              name="Finding feedback"
              description="Thumbs on dashboard findings, scoped to the signed-in installation."
            />
            <BentoCard
              icon={<Database className="h-4 w-4" aria-hidden />}
              name="Delete my data"
              description="Settings → type DELETE to purge the installation. Uninstall also purges."
            />
          </BentoGrid>
        </section>

        <section id="benchmark" className="relative mx-auto max-w-[1200px] scroll-mt-20 px-4 py-16 md:py-28 lg:py-32">
          <AnimatedGridPattern className="pointer-events-none absolute inset-0 h-full w-full text-muted-foreground opacity-40" />
          <div className="relative">
            <h2 className="font-display text-28 md:text-40">Measured on this repo</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              {benchmark.provider} provider, {benchmark.samples} labeled diffs, {benchmark.generated_at}. Not live GitHub
              PRs.
            </p>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Precision" value={benchmark.precision * 100} suffix="%" />
              <Stat label="Recall" value={benchmark.recall * 100} suffix="%" />
              <Stat label="Noise / clean PR" value={benchmark.noise_per_clean_pr ?? 0} decimalPlaces={2} />
              <Stat
                label="Injection fixture pass"
                value={benchmark.injection_pass ?? 0}
                suffix={`/${benchmark.injection_total ?? 0}`}
              />
            </dl>
            <BenchChart />
            <p className="mt-4 text-13 text-muted-foreground">{benchmark.notes}</p>
            <p className="mt-2 text-13">
              <a href={github} target="_blank" rel="noopener noreferrer" className="text-primary">
                README in the repository
              </a>
            </p>
          </div>
        </section>

        <section id="install" className="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-16 md:py-28 lg:py-32">
          <h2 className="font-display text-28 md:text-40">Install in three steps</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {["Install the GitHub App", "Choose repositories", "Open a pull request"].map((s, i) => (
              <li key={s} className="card p-5">
                <p className="font-mono text-12 text-primary">0{i + 1}</p>
                <p className="mt-2 text-16 font-medium">{s}</p>
              </li>
            ))}
          </ol>
          <Terminal className="mt-8" title="local">
            <p>
              <span className="text-primary">$</span> docker compose up -d
            </p>
            <p>
              <span className="text-primary">$</span> cd backend && py -3.11 -m uvicorn reviewradar.api.main:app
              --reload --port 8000
            </p>
            <p className="text-zinc-500"># then open a pull request on an installed repo</p>
          </Terminal>
          <Button asChild size="lg" className="mt-8">
            <a href={install} target="_blank" rel="noopener noreferrer">
              Install on GitHub
            </a>
          </Button>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-16 md:py-28 lg:py-32">
          <h2 className="font-display text-28">FAQ</h2>
          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="llm">
              <AccordionTrigger>What data is sent to the LLM provider?</AccordionTrigger>
              <AccordionContent>
                A redacted unified diff, PR title and body, optional team rules, optional static-analysis text. Secrets
                are stripped first. The model has no tools.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="private">
              <AccordionTrigger>Are private repos supported?</AccordionTrigger>
              <AccordionContent>
                Yes, via a GitHub App installation token minted per job and not stored.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="merge">
              <AccordionTrigger>Can it block merges?</AccordionTrigger>
              <AccordionContent>
                No. It posts one COMMENT review only. It does not request changes or set status checks.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="cost">
              <AccordionTrigger>What does it cost?</AccordionTrigger>
              <AccordionContent>
                The last fake-provider eval cost was ${Number(benchmark.cost_usd).toFixed(4)}. Live Gemini/Groq spend
                depends on your keys and budgets.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="delete">
              <AccordionTrigger>Can I delete my data?</AccordionTrigger>
              <AccordionContent>
                Yes. Settings → type DELETE to purge the installation. Uninstall also purges.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <section className="relative overflow-hidden border-y border-border px-4 py-20">
          <RadarMark className="pointer-events-none absolute right-8 top-4 h-40 w-40 text-primary opacity-30" sweep />
          <div className="relative mx-auto max-w-[1200px] text-center">
            <h2 className="font-display text-28 md:text-40">Stay quiet until the diff is wrong.</h2>
            <BorderBeam className="mx-auto mt-8 inline-block">
              <Button asChild size="lg" className="rounded-xl">
                <a href={install} target="_blank" rel="noopener noreferrer">
                  Install on GitHub
                </a>
              </Button>
            </BorderBeam>
          </div>
        </section>
      </main>
      <MarketingFooter githubHref={github} />
    </div>
  );
}

function Stat({
  label,
  value,
  suffix = "",
  decimalPlaces = 0,
}: {
  label: string;
  value: number;
  suffix?: string;
  decimalPlaces?: number;
}) {
  return (
    <div className="card p-4">
      <dt className="text-12 text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-mono text-28">
        <NumberTicker value={value} decimalPlaces={decimalPlaces} suffix={suffix} />
      </dd>
    </div>
  );
}

function FeatureRow({
  n,
  title,
  bullets,
  children,
  reverse,
}: {
  n: string;
  title: string;
  bullets: string[];
  children: ReactNode;
  reverse?: boolean;
}) {
  return (
    <BlurFade>
      <div className={`grid items-center gap-10 lg:grid-cols-2 ${reverse ? "lg:[&>div:first-child]:order-2" : ""}`}>
        <div>
          <p className="font-mono text-12 text-primary">{n}</p>
          <h3 className="mt-2 text-20 font-medium">{title}</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-14 text-muted-foreground">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div>{children}</div>
      </div>
    </BlurFade>
  );
}
