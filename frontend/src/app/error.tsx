"use client";

import { RadarMark } from "@/components/radar-mark";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="content" className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <RadarMark className="h-16 w-16 text-primary" />
      <h1 className="mt-6 text-20">Something went wrong</h1>
      <p className="mt-2 text-14 text-muted-foreground">The page could not be rendered.</p>
      {error.digest ? <p className="mt-2 font-mono text-12 text-muted-foreground">error {error.digest}</p> : null}
      <button type="button" onClick={reset} className="mt-6 rounded-md border border-border px-3 py-1.5 text-13">
        Retry
      </button>
    </main>
  );
}
