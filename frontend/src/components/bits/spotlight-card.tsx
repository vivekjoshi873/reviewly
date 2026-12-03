"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Pointer spotlight card, adapted from React Bits Spotlight Card. */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      className={cn("card group relative overflow-hidden", className)}
      onPointerMove={(e) => {
        const box = ref.current?.getBoundingClientRect();
        if (!box) return;
        ref.current?.style.setProperty("--spot-x", `${e.clientX - box.left}px`);
        ref.current?.style.setProperty("--spot-y", `${e.clientY - box.top}px`);
      }}
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-180 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(220px circle at var(--spot-x, 50%) var(--spot-y, 0%), color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)",
        }}
        aria-hidden
      />
      <div className="relative">{children}</div>
    </div>
  );
}
