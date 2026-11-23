"use client";

import { ErrorState, Nav } from "@/components/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <ErrorState message="This page failed to load." onRetry={reset} />
      </main>
    </>
  );
}
