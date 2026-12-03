import { RadarMark } from "@/components/radar-mark";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main id="content" className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <RadarMark className="h-16 w-16 text-primary" />
      <h1 className="mt-6 text-20">No access</h1>
      <p className="mt-2 max-w-sm text-14 text-muted-foreground">
        That repository or review belongs to another GitHub App installation.
      </p>
      <Link href="/login" className="mt-6 text-13 text-primary">
        Sign in
      </Link>
    </main>
  );
}
