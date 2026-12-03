"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Safari } from "@/components/magicui/safari";

export function DashboardPreview({ hasScreenshots }: { hasScreenshots: boolean }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const theme = mounted && resolvedTheme === "light" ? "light" : "dark";

  return (
    <div className="origin-center transition duration-300 hover:-rotate-1 hover:scale-[1.01] motion-reduce:transform-none">
      <Safari url="localhost:3000/overview">
        {hasScreenshots ? (
          <Image
            src={`/screens/overview-${theme}.png`}
            alt={`ReviewRadar overview in ${theme} theme`}
            width={1440}
            height={900}
            className="h-auto w-full"
            unoptimized
          />
        ) : (
          <CodedOverview />
        )}
      </Safari>
    </div>
  );
}

function CodedOverview() {
  return (
    <div className="space-y-3 p-4">
      <p className="text-13 font-medium">Overview</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {["Reviews", "Findings", "Latency", "Cost"].map((l) => (
          <div key={l} className="rounded-md border border-border p-2">
            <p className="text-[10px] text-muted-foreground">{l}</p>
            <p className="font-mono text-16">—</p>
          </div>
        ))}
      </div>
      <p className="text-12 text-muted-foreground">
        Same card layout as this app’s overview. Numbers load after GitHub sign-in and a stored review.
      </p>
    </div>
  );
}
