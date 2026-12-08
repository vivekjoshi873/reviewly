import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { CollageLayer } from "@/components/landing/collage/collage-layer";

export function LandingHero({ install }: { install: string }) {
  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <CollageLayer />
      <div className="relative z-20 mx-auto flex min-h-[100svh] max-w-4xl flex-col items-center justify-center px-6 pb-28 text-center">
        <h1 className="hero-display text-ink">
          Stay quiet
          <br />
          until the line is wrong.
        </h1>
        <p className="mt-6 max-w-md text-16 text-muted-foreground">
          {BRAND} reads the pull request diff, redacts secrets, and posts at most ten comments that quote an added line.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={install}
            target="_blank"
            rel="noopener noreferrer"
            className="eyebrow rounded-full bg-primary px-5 py-3 text-[13px] text-primary-foreground"
          >
            Install on GitHub
          </a>
          <Link href="#how" className="eyebrow rounded-full border border-border bg-white/80 px-5 py-3 text-[13px] dark:bg-transparent">
            See how it works
          </Link>
        </div>
      </div>
    </section>
  );
}
