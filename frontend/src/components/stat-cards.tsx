"use client";

import { CountUp } from "@/components/count-up";
import { Spark } from "@/components/overview-charts";
import { SpotlightCard } from "@/components/bits/spotlight-card";

export function StatCards({
  cards,
}: {
  cards: { label: string; value: number; digits: number; suffix?: string; delta: number; spark: number[] }[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <SpotlightCard key={c.label} className="p-4">
          <p className="text-12 text-muted-foreground">{c.label}</p>
          <p className="mt-2 text-28 font-medium tabular">
            <CountUp value={c.value} digits={c.digits} />
            {c.suffix ?? ""}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-12 text-muted-foreground tabular">
              {c.delta >= 0 ? "+" : ""}
              {c.delta}% vs prior
            </span>
            <Spark values={c.spark} />
          </div>
        </SpotlightCard>
      ))}
    </div>
  );
}
