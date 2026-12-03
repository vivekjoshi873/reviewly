"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AnimatedList({
  items,
  intervalMs = 400,
  className,
}: {
  items: ReactNode[];
  intervalMs?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? items.length : 1);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      setN((v) => (v >= items.length ? 1 : v + 1));
    }, intervalMs);
    return () => clearInterval(id);
  }, [items.length, intervalMs, reduce]);

  return (
    <ul className={cn("space-y-1.5 overflow-hidden", className)}>
      <AnimatePresence initial={false}>
        {items.slice(0, n).map((item, i) => (
          <motion.li
            key={i}
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-12"
          >
            {item}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
