"use client";

import { cn } from "@/lib/utils";

export function BorderBeam({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl", className)}>
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] motion-reduce:hidden"
        aria-hidden
        style={{
          padding: 1,
          background:
            "conic-gradient(from var(--beam-angle, 0deg), transparent 40%, hsl(var(--primary) / 0.7), transparent 60%)",
          animation: "beam-spin 8s linear infinite",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
        }}
      />
      <div className="relative rounded-[inherit] bg-card">{children}</div>
    </div>
  );
}
