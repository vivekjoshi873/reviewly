"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-3">
      <h1 className="text-20">Could not load this page</h1>
      <p className="text-14 text-muted-foreground">The API may be down, or this installation has no data yet.</p>
      <button type="button" onClick={reset} className="rounded-md border border-border px-3 py-1.5 text-13">
        Retry
      </button>
    </div>
  );
}
