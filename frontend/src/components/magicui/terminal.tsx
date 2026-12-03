import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Terminal({
  children,
  title = "reviewradar",
  className,
}: {
  children: ReactNode;
  title?: string;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-[#0d1117] shadow-sm", className)}>
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" aria-hidden />
        <span className="ml-2 font-mono text-12 text-zinc-400">{title}</span>
      </div>
      <div className="p-4 font-mono text-12 leading-6 text-zinc-200">{children}</div>
    </div>
  );
}
