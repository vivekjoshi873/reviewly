import { RadarMark } from "@/components/radar-mark";
import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <RadarMark className="h-16 w-16 text-primary" />
      <h1 className="mt-6 text-20">Page not found</h1>
      <p className="mt-2 text-14 text-muted-foreground">That route does not exist in this dashboard.</p>
      <Link href="/" className="mt-6 text-13 text-primary">
        Back home
      </Link>
    </main>
  );
}
