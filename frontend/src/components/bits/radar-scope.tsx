"use client";

import { useEffect, useRef } from "react";

/** Phosphor radar scope inspired by React Bits Radar (https://reactbits.dev/backgrounds/radar). */
export function RadarScope({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3ef09a";
    let raf = 0;
    let angle = -Math.PI / 2;
    const blips = Array.from({ length: 6 }, (_, i) => ({
      a: (i / 6) * Math.PI * 2,
      r: 0.25 + (i % 3) * 0.18,
      w: 0.12 + i * 0.02,
    }));

    const fit = () => {
      const parent = canvas.parentElement;
      const w = parent?.clientWidth ?? 600;
      const h = parent?.clientHeight ?? 400;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = w * 0.72;
      const cy = h * 0.48;
      const radius = Math.min(w, h) * 0.42;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.22;
      for (let i = 1; i <= 5; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (radius * i) / 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();
      if (!reduce) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, -0.85, 0);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.12;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(radius, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = color;
      for (const b of blips) {
        const lit = reduce ? 0.7 : Math.max(0, 1 - Math.abs((((angle - b.a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / 1.2);
        ctx.globalAlpha = 0.15 + lit * 0.85;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(b.a) * radius * b.r, cy + Math.sin(b.a) * radius * b.r, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    fit();
    draw();
    const onResize = () => {
      fit();
      draw();
    };
    window.addEventListener("resize", onResize);
    if (!reduce) {
      const tick = () => {
        angle += 0.012;
        draw();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden />;
}
