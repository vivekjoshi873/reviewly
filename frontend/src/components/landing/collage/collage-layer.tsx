"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import benchmark from "@/data/benchmark.json";
import {
  BenchSticker,
  ChecklistSticker,
  CodeSticker,
  CommentSticker,
  CursorSticker,
  FeedbackSticker,
  LatencySticker,
  PipelineSticker,
  RadarSticker,
  SecretSticker,
  SeverityStickers,
  TerminalSticker,
} from "@/components/landing/collage/stickers";

const ITEMS = [
  { node: <CommentSticker />, top: "6%", left: "-2%", rot: -7, depth: 18, mobile: true },
  { node: <SeverityStickers />, top: "22%", left: "6%", rot: 6, depth: 10, mobile: true },
  { node: <CodeSticker />, top: "58%", left: "-4%", rot: -4, depth: 22, mobile: true },
  { node: <RadarSticker />, top: "78%", left: "10%", rot: 8, depth: 8, mobile: false },
  { node: <TerminalSticker />, top: "8%", left: "78%", rot: 5, depth: 16, mobile: true },
  { node: <PipelineSticker />, top: "28%", left: "72%", rot: -6, depth: 12, mobile: true },
  { node: <SecretSticker />, top: "50%", left: "80%", rot: 7, depth: 20, mobile: true },
  { node: <FeedbackSticker />, top: "70%", left: "74%", rot: -3, depth: 9, mobile: false },
  { node: <CursorSticker />, top: "84%", left: "58%", rot: 4, depth: 6, mobile: false },
  { node: <BenchSticker precision={benchmark.precision} recall={benchmark.recall} />, top: "86%", left: "78%", rot: -5, depth: 14, mobile: false },
  { node: <ChecklistSticker />, top: "2%", left: "18%", rot: 3, depth: 11, mobile: false },
  { node: <LatencySticker />, top: "40%", left: "88%", rot: -8, depth: 15, mobile: false },
];

export function CollageLayer() {
  const reduce = useReducedMotion();
  const bounds = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [shift, setShift] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduce || narrow) return;
    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setShift({ x, y });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduce, narrow]);

  return (
    <div ref={bounds} className="collage-layer pointer-events-none absolute inset-0" aria-hidden>
      {ITEMS.map((item, i) => (
        <motion.div
          key={i}
          className="collage-card pointer-events-auto absolute"
          data-mobile={item.mobile ? "1" : "0"}
          style={{ top: item.top, left: item.left, zIndex: 10 + (i % 4) }}
          drag={reduce || narrow ? false : true}
          dragConstraints={bounds}
          dragElastic={0.15}
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          animate={
            reduce
              ? undefined
              : {
                  opacity: 1,
                  scale: 1,
                  y: [0, -3, 0],
                  x: narrow ? 0 : shift.x * item.depth,
                }
          }
          transition={
            reduce
              ? undefined
              : { opacity: { delay: i * 0.04, duration: 0.35 }, y: { duration: 5 + (i % 3), repeat: Infinity, ease: "easeInOut" } }
          }
          whileHover={reduce ? undefined : { rotate: 0, scale: 1.04 }}
        >
          <div style={{ transform: `rotate(${item.rot}deg)` }}>{item.node}</div>
        </motion.div>
      ))}
    </div>
  );
}
