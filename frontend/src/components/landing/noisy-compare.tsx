"use client";

import { useMemo } from "react";
import { AnimatedList } from "@/components/magicui/animated-list";

const NOISE = Array.from({ length: 20 }, (_, i) => `style: missing docstring (${i + 1})`);
const QUIET = ["critical · SQL interpolation quotes an added line", "warning · uncaught timeout on new handler"];

export function NoisyCompare() {
  const items = useMemo(
    () =>
      NOISE.map((t) => (
        <span key={t} className="block rounded border border-border px-2 py-1 text-muted-foreground">
          {t}
        </span>
      )),
    [],
  );
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-2">
      <div className="card max-h-64 overflow-hidden p-5">
        <p className="text-12 text-muted-foreground">Noisy bot</p>
        <p className="mt-1 font-mono text-28 tabular">20 comments</p>
        <p className="mb-3 mt-1 text-12 text-muted-foreground">Labeled demo comparison, not a measured vendor average.</p>
        <AnimatedList intervalMs={180} items={items} />
      </div>
      <div className="card border-primary/40 p-5">
        <p className="text-12 text-primary">ReviewRadar</p>
        <p className="mt-1 font-mono text-28 tabular">2 comments</p>
        <p className="mb-3 mt-1 text-12 text-muted-foreground">
          Cap is ten. This demo shows two evidence-backed notes on a dirty diff.
        </p>
        <ul className="space-y-2">
          {QUIET.map((t) => (
            <li key={t} className="rounded-md border border-primary/30 bg-accent px-3 py-2 text-13">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
