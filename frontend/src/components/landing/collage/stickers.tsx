import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";

function Grain({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div className={`poster relative overflow-hidden ${className}`}>
      <div className="poster-grain pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="relative">{children}</div>
    </div>
  );
}

export function CommentSticker() {
  return (
    <Grain className="w-[210px] bg-white p-3 text-[var(--poster-ink)]">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9a3412]">Critical</p>
      <p className="mt-1 text-[13px] font-medium leading-snug">SQL string is built from the request.</p>
      <p className="mt-2 rounded bg-[#ecfdf3] px-2 py-1 font-mono text-[11px] text-[#14532d]">+ cursor.execute(sql, (user_id,))</p>
    </Grain>
  );
}

export function SeverityStickers() {
  const items = [
    ["Critical", "var(--poster-coral)"],
    ["Warning", "var(--poster-sun)"],
    ["Suggestion", "var(--poster-sky)"],
  ] as const;
  return (
    <div className="flex flex-col gap-2">
      {items.map(([label, bg]) => (
        <span
          key={label}
          className="poster px-3 py-1 text-[12px] font-bold uppercase tracking-wide"
          style={{ background: bg, color: "var(--poster-ink)" }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

export function CodeSticker() {
  return (
    <div className="poster w-[220px] p-3 font-mono text-[12px] text-white" style={{ background: "var(--poster-cobalt)" }}>
      <p className="opacity-80">app.py</p>
      <p className="mt-2 rounded bg-black/25 px-1">sql = f&quot;SELECT * FROM users WHERE id={'{'}id{'}'}&quot;</p>
    </div>
  );
}

export function RadarSticker() {
  return (
    <div className="poster grid h-[120px] w-[120px] place-items-center bg-[var(--poster-mint)] text-[var(--poster-ink)]">
      <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden>
        <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="40" cy="40" r="18" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="40" cy="40" r="6" fill="#D4F26B" stroke="currentColor" strokeWidth="3" />
      </svg>
    </div>
  );
}

export function TerminalSticker() {
  return (
    <Grain className="w-[200px] bg-[var(--poster-ink)] p-3 font-mono text-[11px] text-[#F5F5F4]">
      <p className="text-[#D4F26B]">review</p>
      <p className="mt-1">redact · detect · verify</p>
      <p className="mt-1">posted 1 · dropped 4</p>
    </Grain>
  );
}

export function PipelineSticker() {
  const steps = ["Filter", "Redact", "Detect", "Verify", "Post"];
  return (
    <Grain className="w-[230px] bg-white p-3 text-[var(--poster-ink)]">
      <p className="text-[11px] font-semibold uppercase tracking-wide">Pipeline</p>
      <p className="mt-2 text-[12px] font-bold leading-relaxed">{steps.join(" → ")}</p>
    </Grain>
  );
}

export function SecretSticker() {
  return (
    <Grain className="w-[180px] bg-[var(--poster-pink)] p-3 text-[var(--poster-ink)]">
      <p className="text-[11px] font-bold uppercase tracking-wide">Secret redacted</p>
      <p className="mt-2 font-mono text-[16px] font-bold tracking-widest">********</p>
    </Grain>
  );
}

export function FeedbackSticker() {
  return (
    <div className="poster flex gap-2 bg-white p-2 text-[var(--poster-ink)]">
      <span className="rounded-full bg-[var(--poster-mint)] px-3 py-1 text-[12px] font-bold">Yes</span>
      <span className="rounded-full bg-[var(--poster-coral)] px-3 py-1 text-[12px] font-bold">No</span>
    </div>
  );
}

export function CursorSticker() {
  return (
    <div className="poster bg-[var(--poster-sun)] px-3 py-2 text-[13px] font-bold text-[var(--poster-ink)]">
      points at the added line
    </div>
  );
}

export function BenchSticker({ precision, recall }: { precision: number; recall: number }) {
  return (
    <Grain className="w-[180px] bg-white p-3 text-[var(--poster-ink)]">
      <p className="text-[11px] font-semibold uppercase tracking-wide">Eval sample</p>
      <p className="mt-2 font-mono text-[13px] tabular">precision {(precision * 100).toFixed(0)}%</p>
      <p className="font-mono text-[13px] tabular">recall {(recall * 100).toFixed(0)}%</p>
    </Grain>
  );
}

export function ChecklistSticker() {
  return (
    <Grain className="w-[190px] bg-[var(--poster-violet)] p-3 text-white">
      <p className="text-[12px] font-bold">0 secrets sent</p>
      <p className="mt-1 text-[12px] font-bold">0 notes off the diff</p>
    </Grain>
  );
}

export function LatencySticker() {
  return (
    <Grain className="w-[150px] bg-[var(--poster-sky)] p-3 text-[var(--poster-ink)]">
      <p className="text-[11px] font-semibold uppercase tracking-wide">Sample latency</p>
      <p className="mt-1 font-mono text-[22px] font-bold tabular">0 ms</p>
      <p className="text-[10px]">{BRAND} fake-provider eval</p>
    </Grain>
  );
}
