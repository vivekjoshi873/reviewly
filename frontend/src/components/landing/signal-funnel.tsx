"use client";

import { useId } from "react";
import { RadarMark } from "@/components/radar-mark";

const PRS = [
  { id: "1042", file: "app.py", delta: "+18" },
  { id: "1043", file: "auth.ts", delta: "+41" },
  { id: "1044", file: "api.ts", delta: "+9" },
  { id: "1045", file: "jobs.py", delta: "+27" },
  { id: "1046", file: "diff.py", delta: "+6" },
];

const PATHS = [
  "M 96 28 C 220 28, 300 150, 430 160",
  "M 96 76 C 210 80, 300 148, 430 160",
  "M 96 124 C 200 124, 300 155, 430 160",
  "M 96 172 C 210 168, 300 165, 430 160",
  "M 96 220 C 220 220, 310 175, 430 160",
];

export function SignalFunnel() {
  const uid = useId().replace(/:/g, "");
  return (
    <div className="mt-12 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid items-stretch lg:grid-cols-2">
        <div
          className="relative min-h-[320px] bg-[radial-gradient(circle_at_80%_50%,hsl(var(--primary)/0.12),transparent_55%)] p-4 sm:p-6"
          aria-hidden
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(hsl(var(--border)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
          <svg viewBox="0 0 560 280" className="relative h-full w-full min-h-[280px]">
            <defs>
              <linearGradient id={`beam-${uid}`} x1="0" x2="1">
                <stop offset="0%" stopColor="hsl(var(--muted-foreground))" stopOpacity="0.25" />
                <stop offset="55%" stopColor="hsl(var(--primary))" stopOpacity="0.95" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            {PATHS.map((d, i) => (
              <path
                key={d}
                d={d}
                fill="none"
                stroke={`url(#beam-${uid})`}
                strokeWidth="2"
                className="motion-reduce:animate-none"
                style={{
                  strokeDasharray: "10 8",
                  animation: "funnel-flow 2.8s linear infinite",
                  animationDelay: `${i * 0.28}s`,
                }}
              />
            ))}
            {PRS.map((pr, i) => (
              <g key={pr.id} transform={`translate(4 ${8 + i * 48})`}>
                <rect width="92" height="40" rx="8" className="fill-background stroke-border" strokeWidth="1" />
                <text x="10" y="16" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="ui-monospace,monospace">
                  #{pr.id}
                </text>
                <text x="10" y="30" fill="hsl(var(--foreground))" fontSize="11" fontFamily="ui-sans-serif,system-ui">
                  {pr.file} {pr.delta}
                </text>
              </g>
            ))}
            <circle cx="430" cy="160" r="34" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="1.5" />
            <circle cx="430" cy="160" r="22" fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.35" />
            <circle cx="430" cy="160" r="6" fill="hsl(var(--primary))" />
            <g transform="translate(472 128)">
              <rect width="80" height="28" rx="6" fill="hsl(var(--accent))" stroke="hsl(var(--primary))" strokeOpacity="0.5" />
              <text x="10" y="18" fill="hsl(var(--primary))" fontSize="11" fontFamily="ui-sans-serif,system-ui">
                2 notes
              </text>
              <rect y="36" width="80" height="28" rx="6" fill="hsl(var(--background))" stroke="hsl(var(--border))" />
              <text x="10" y="54" fill="hsl(var(--muted-foreground))" fontSize="11" fontFamily="ui-sans-serif,system-ui">
                rest quiet
              </text>
            </g>
          </svg>
        </div>
        <div className="flex flex-col justify-center border-t border-border p-6 sm:p-10 lg:border-l lg:border-t-0">
          <p className="text-12 font-medium uppercase tracking-[0.18em] text-primary">Signal, not volume</p>
          <h3 className="mt-3 font-display text-28 md:text-40">Five PRs. Two comments that quote a line.</h3>
          <p className="mt-4 max-w-md text-16 text-muted-foreground">
            ReviewRadar funnels untrusted diffs through redaction and an added-line check. Anything that cannot quote
            the change is dropped. The rest stays under a hard cap of ten.
          </p>
          <p className="mt-3 text-12 text-muted-foreground">
            Illustration of the product rule, not a measured traffic volume.
          </p>
          <div className="mt-6 flex items-center gap-3 text-13 text-muted-foreground">
            <RadarMark className="h-8 w-8 text-primary" sweep />
            HMAC in · COMMENT review out
          </div>
        </div>
      </div>
    </div>
  );
}
