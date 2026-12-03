import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Safari({
  children,
  url = "reviewradar.local/overview",
  className,
}: {
  children: ReactNode;
  url?: string;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card shadow-sm", className)}>
      <div className="flex items-center gap-2 border-b border-border bg-secondary px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-critical/70" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-warning/70" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-primary/70" aria-hidden />
        <span className="ml-2 flex-1 truncate rounded-md bg-background px-2 py-0.5 font-mono text-12 text-muted-foreground">
          {url}
        </span>
      </div>
      <div className="bg-background">{children}</div>
    </div>
  );
}
