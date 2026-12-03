import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <main id="content" className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-display text-28">Terms</h1>
      <p className="mt-4 text-14 text-muted-foreground">
        ReviewRadar is a comment-only GitHub App. It does not block merges or set required status checks. Use is subject
        to your GitHub App installation and the licenses in this repository. This page is not legal advice.
      </p>
      <p className="mt-6 text-14">
        <Link href="/" className="text-primary">
          Back to home
        </Link>
      </p>
    </main>
  );
}
