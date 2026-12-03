export function RadarMark({ className = "h-7 w-7", sweep = false }: { className?: string; sweep?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.25" />
      <circle cx="32" cy="32" r="18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <circle cx="32" cy="32" r="2.2" fill="currentColor" />
      {sweep ? (
        <path
          className="radar-sweep"
          d="M32 32 L32 4 A28 28 0 0 1 56 20 Z"
          fill="currentColor"
          opacity="0.18"
        />
      ) : null}
    </svg>
  );
}
