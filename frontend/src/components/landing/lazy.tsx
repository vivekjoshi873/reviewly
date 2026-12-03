"use client";

import dynamic from "next/dynamic";

export const PrReviewLoop = dynamic(() => import("./pr-review-loop").then((m) => m.PrReviewLoop), {
  ssr: false,
  loading: () => <div className="h-[320px] rounded-xl border border-border bg-card" aria-hidden />,
});

export const HowItWorks = dynamic(() => import("./how-it-works").then((m) => m.HowItWorks), {
  ssr: false,
  loading: () => <div className="h-48 rounded-xl border border-border bg-card" aria-hidden />,
});

export const NoisyCompare = dynamic(() => import("./noisy-compare").then((m) => m.NoisyCompare), {
  ssr: false,
});

export const BenchChart = dynamic(() => import("./bench-chart").then((m) => m.BenchChart), { ssr: false });

export const DashboardPreview = dynamic(() => import("./dashboard-preview").then((m) => m.DashboardPreview), {
  ssr: false,
});
