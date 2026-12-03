"use client";

import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import type { Stats } from "@/lib/schemas";

const trendConfig = {
  reviews: { label: "Reviews", color: "hsl(var(--chart-1))" },
  findings: { label: "Findings", color: "hsl(var(--chart-2))" },
} satisfies ChartConfig;

export function OverviewCharts({ stats }: { stats: Stats }) {
  const [table, setTable] = useState(false);
  const trend = stats.trend.map((row) => ({
    label: String(row.day),
    reviews: row.reviews,
    findings: row.findings ?? 0,
  }));
  const cats = Object.entries(stats.top_categories);
  const catMax = Math.max(1, ...cats.map(([, v]) => v));

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="card p-4 lg:col-span-2" aria-label="Reviews and findings over time">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-13 font-medium">Reviews and findings</h2>
          <Button type="button" variant="ghost" size="sm" onClick={() => setTable((v) => !v)}>
            {table ? "View chart" : "View as table"}
          </Button>
        </div>
        {table ? (
          <table className="w-full text-left text-13">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-1">Day</th>
                <th className="py-1">Reviews</th>
                <th className="py-1">Findings</th>
              </tr>
            </thead>
            <tbody>
              {trend.map((row) => (
                <tr key={row.label} className="border-t border-border">
                  <td className="py-1">{row.label}</td>
                  <td className="tabular">{row.reviews}</td>
                  <td className="tabular">{row.findings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ChartContainer config={trendConfig} className="h-[260px] w-full">
            {({ width, height }) => (
              <LineChart width={width} height={height} data={trend} margin={{ left: 4, right: 8, top: 8, bottom: 8 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend content={<ChartLegendContent />} />
                <Line
                  type="monotone"
                  dataKey="reviews"
                  stroke="var(--color-reviews)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="findings"
                  stroke="var(--color-findings)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            )}
          </ChartContainer>
        )}
      </section>
      <section className="card p-4" aria-label="Top finding categories">
        <h2 className="mb-3 text-13 font-medium">Top categories</h2>
        <ul className="space-y-3">
          {cats.map(([name, value]) => (
            <li key={name}>
              <div className="flex justify-between text-12">
                <span>{name}</span>
                <span className="tabular text-muted-foreground">{value}</span>
              </div>
              <div className="mt-1 h-1.5 rounded bg-secondary">
                <div className="h-1.5 rounded bg-primary" style={{ width: `${(value / catMax) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function Spark({ values }: { values: number[] }) {
  const data = values.map((v, i) => ({ i, v }));
  return (
    <LineChart width={96} height={32} data={data} margin={{ top: 4, right: 0, left: 0, bottom: 4 }}>
      <Line
        type="monotone"
        dataKey="v"
        stroke="hsl(var(--chart-1))"
        strokeWidth={1.5}
        dot={false}
        isAnimationActive={false}
      />
    </LineChart>
  );
}
