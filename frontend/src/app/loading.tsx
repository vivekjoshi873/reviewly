import { Nav, Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 py-8 space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </main>
    </>
  );
}
