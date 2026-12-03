"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function BlurFade({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.45, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
