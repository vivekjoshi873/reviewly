"use client";

import { useEffect, useState } from "react";
import { RadarMark } from "@/components/radar-mark";
import { SeverityBadge } from "@/components/status-pill";
import { cn } from "@/lib/utils";

export function PrReviewLoop() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(2);
      return;
    }
    const id = setInterval(() => setStep((s) => (s + 1) % 3), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#0d1117] text-left shadow-2xl shadow-black/30">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 font-mono text-12 text-zinc-400">
        <span className="text-zinc-200">app.py</span>
        <span>+2 −0</span>
      </div>
      <pre className="border-b border-white/10 p-3 font-mono text-12 leading-6 text-zinc-300">
        <span className="text-zinc-600"> 12 </span>
        {"def get_user(uid):\n"}
        <span className="bg-[#3d1619] text-[#ffa198]">
          {" 13 +  cursor.execute(f\"SELECT * FROM u WHERE id={uid}\")"}
        </span>
        {"\n"}
        <span className="text-zinc-600"> 14 </span>
        {"    return cursor.fetchone()"}
      </pre>
      <div
        className={cn(
          "space-y-3 p-4 transition-opacity duration-500",
          step === 0 && "opacity-40",
        )}
      >
        <div className="flex items-center gap-2 text-12 text-zinc-400">
          <RadarMark className="h-4 w-4 text-primary" />
          <span className="font-medium text-zinc-200">reviewradar</span>
          <span className="rounded border border-white/10 px-1 text-[10px] uppercase">bot</span>
        </div>
        {step >= 1 ? (
          <>
            <div className="flex items-center gap-2">
              <SeverityBadge severity="critical" />
              <span className="text-12 text-zinc-500">security</span>
            </div>
            <p className="text-14 text-zinc-100">SQL interpolation on an added line.</p>
            <p className="text-13 text-zinc-400">Bind the parameter instead of formatting the query.</p>
          </>
        ) : (
          <p className="text-13 text-zinc-500">Waiting for review…</p>
        )}
        {step >= 2 ? (
          <>
            <div className="overflow-hidden rounded-md border border-white/10 font-mono text-12">
              <div className="bg-[#3d1619] px-3 py-1.5 text-[#ffa198]">
                - cursor.execute(f&quot;SELECT * FROM u WHERE id=&#123;uid&#125;&quot;)
              </div>
              <div className="bg-[#16321f] px-3 py-1.5 text-[#7ee787]">
                + cursor.execute(&quot;SELECT * FROM u WHERE id = %s&quot;, (uid,))
              </div>
            </div>
            <div className="flex justify-end">
              <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-12 text-zinc-200">
                Apply suggestion
              </span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
