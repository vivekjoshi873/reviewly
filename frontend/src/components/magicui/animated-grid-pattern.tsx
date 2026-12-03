export function AnimatedGridPattern({ className = "" }: { className?: string }) {
  return (
    <svg className={className} aria-hidden viewBox="0 0 400 400" fill="none">
      <defs>
        <pattern id="rr-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" stroke="currentColor" strokeOpacity="0.12" />
        </pattern>
      </defs>
      <rect width="400" height="400" fill="url(#rr-grid)" />
    </svg>
  );
}
