"use client";

import type { Stats } from "@/lib/api";
import { Card } from "@/components/ui";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function OverviewCharts({ stats }: { stats: Stats }) {
  const sev = Object.entries(stats.findings_by_severity).map(([name, value]) => ({ name, value }));
  const cats = Object.entries(stats.top_categories).map(([name, value]) => ({ name, value }));
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <Card>
        <h2 className="text-sm font-medium">Reviews</h2>
        <div className="mt-3 h-56" role="img" aria-label="Reviews by day">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.trend}>
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="reviews" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <table className="mt-3 w-full text-left text-sm">
          <caption className="sr-only">Reviews by day</caption>
          <thead>
            <tr>
              <th>Day</th>
              <th>Reviews</th>
            </tr>
          </thead>
          <tbody>
            {stats.trend.map((row) => (
              <tr key={row.day} className="border-t border-line">
                <td>{row.day}</td>
                <td>{row.reviews}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card>
        <h2 className="text-sm font-medium">Top categories</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {cats.map((c) => (
            <li key={c.name} className="flex justify-between">
              <span>{c.name}</span>
              <span className="text-muted">{c.value}</span>
            </li>
          ))}
        </ul>
        <p className="sr-only">
          Severity mix {sev.map((s) => `${s.name} ${s.value}`).join(", ")}
        </p>
      </Card>
    </div>
  );
}
