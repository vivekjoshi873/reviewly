import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main id="content" className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-display text-28">Privacy</h1>
      <p className="mt-4 text-14 text-muted-foreground">
        ReviewRadar stores installation, repository, and review records needed to show the dashboard. Secrets are
        redacted before any LLM call. You can purge an installation from Settings (type DELETE) or by uninstalling the
        GitHub App. We do not invent a third-party analytics vendor list here.
      </p>
      <p className="mt-6 text-14">
        <Link href="/" className="text-primary">
          Back to home
        </Link>
      </p>
    </main>
  );
}
