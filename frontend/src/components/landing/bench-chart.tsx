"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import benchmark from "@/data/benchmark.json";

const data = [
  { name: "Precision %", value: Math.round(benchmark.precision * 1000) / 10 },
  { name: "Recall %", value: Math.round(benchmark.recall * 1000) / 10 },
  { name: "Noise / clean", value: benchmark.noise_per_clean_pr ?? 0 },
];

export function BenchChart() {
  return (
    <div className="mt-8 h-56 w-full" role="img" aria-label="Bar chart of precision, recall, and noise per clean PR from the last eval JSON.">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
