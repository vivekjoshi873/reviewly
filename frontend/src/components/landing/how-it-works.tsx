"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    n: "01",
    title: "Open a PR",
    body: "GitHub sends pull_request. Drafts, bots, and skip-review labels are ignored.",
  },
  {
    n: "02",
    title: "Redact and filter",
    body: "Secrets stripped. Lockfiles, binaries, and oversized files dropped before any model call.",
  },
  {
    n: "03",
    title: "Detect and verify",
    body: "LLM via Provider only. Every finding must match an added line and quote it.",
  },
  {
    n: "04",
    title: "Post comments",
    body: "At most ten inline notes plus a walkthrough. One COMMENT review, never a merge block.",
  },
];

function MiniDiff({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 160 72" className="h-16 w-full" aria-hidden>
      <rect width="160" height="72" rx="6" className="fill-secondary" />
      <rect x="8" y="10" width="144" height="10" rx="2" className={active ? "fill-primary/40" : "fill-muted-foreground/30"} />
      <rect x="8" y="28" width="120" height="10" rx="2" className="fill-critical/50" />
      <rect x="8" y="46" width="96" height="10" rx="2" className="fill-muted-foreground/20" />
    </svg>
  );
}

function MiniRedact({ active }: { active: boolean }) {
  return (
    <div className="flex flex-wrap gap-1" aria-hidden>
      {["AWS_KEY", "token", "*.lock", "vendor/"].map((c) => (
        <span
          key={c}
          className={cn(
            "rounded-full border px-2 py-0.5 font-mono text-[10px]",
            active ? "border-primary/50 text-primary" : "border-border text-muted-foreground",
          )}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

function MiniPipe({ active }: { active: boolean }) {
  return (
    <ol className="flex gap-1 font-mono text-[10px]" aria-hidden>
      {["detect", "schema", "verify"].map((s, i) => (
        <li
          key={s}
          className={cn(
            "rounded border px-1.5 py-1",
            active && i === 2 ? "border-primary text-primary" : "border-border text-muted-foreground",
          )}
        >
          {s}
        </li>
      ))}
    </ol>
  );
}

function MiniComment({ active }: { active: boolean }) {
  return (
    <div className={cn("rounded-md border p-2 text-[10px]", active ? "border-primary/40" : "border-border")} aria-hidden>
      <p className="text-muted-foreground">app.py:13</p>
      <p className="mt-1">Quoted added line · suggestion fence</p>
    </div>
  );
}

const VISUALS = [MiniDiff, MiniRedact, MiniPipe, MiniComment];

export function HowItWorks() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(3);
      return;
    }
    const id = window.setInterval(() => setActive((a) => (a + 1) % 4), 2400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute left-[6%] right-[6%] top-7 hidden h-0.5 bg-border md:block" aria-hidden>
        <div
          className="h-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${(active / 3) * 100}%` }}
        />
      </div>
      <ol className="relative grid gap-4 md:grid-cols-4">
        {STEPS.map((s, i) => {
          const Visual = VISUALS[i];
          return (
            <li
              key={s.n}
              className={cn(
                "card relative p-5 transition",
                active === i ? "border-primary/50 shadow-sm" : "opacity-80",
              )}
            >
              <p className="font-mono text-12 text-primary">{s.n}</p>
              <h3 className="mt-2 text-16 font-medium">{s.title}</h3>
              <p className="mt-2 text-13 text-muted-foreground">{s.body}</p>
              <div className="mt-4">
                <Visual active={active === i} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
