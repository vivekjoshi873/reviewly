import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function ShineBorder({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-border", className)}>
      <div
        className="pointer-events-none absolute inset-0 opacity-40 motion-reduce:hidden"
        style={{
          background:
            "linear-gradient(105deg, transparent 40%, hsl(var(--primary) / 0.25) 50%, transparent 60%)",
          backgroundSize: "200% 100%",
          animation: "shine 6s linear infinite",
        }}
        aria-hidden
      />
      <div className="relative">{children}</div>
    </div>
  );
}
