import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Marquee({
  children,
  className,
  pauseOnHover = true,
}: {
  children: ReactNode;
  className?: string;
  pauseOnHover?: boolean;
}) {
  return (
    <div
      className={cn(
        "group flex overflow-hidden [--duration:40s] [--gap:2rem]",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-full shrink-0 items-center gap-[var(--gap)] animate-marquee",
          pauseOnHover && "group-hover:[animation-play-state:paused]",
          "motion-reduce:animate-none",
        )}
      >
        {children}
      </div>
      <div
        className={cn(
          "flex min-w-full shrink-0 items-center gap-[var(--gap)] animate-marquee",
          pauseOnHover && "group-hover:[animation-play-state:paused]",
          "motion-reduce:animate-none",
        )}
        aria-hidden
      >
        {children}
      </div>
    </div>
  );
}
