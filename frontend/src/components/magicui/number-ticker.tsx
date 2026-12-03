"use client";

import { useEffect, useRef, useState } from "react";

export function NumberTicker({
  value,
  decimalPlaces = 0,
  suffix = "",
  prefix = "",
}: {
  value: number;
  decimalPlaces?: number;
  suffix?: string;
  prefix?: string;
}) {
  const [n, setN] = useState(0);
  const reduced = useRef(false);
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) {
      setN(value);
      return;
    }
    const start = performance.now();
    const dur = 900;
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <span className="tabular">
      {prefix}
      {n.toFixed(decimalPlaces)}
      {suffix}
    </span>
  );
}
