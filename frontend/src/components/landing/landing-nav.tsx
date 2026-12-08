"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { RadarMark } from "@/components/radar-mark";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#security", label: "Security" },
  { href: "#benchmark", label: "Benchmark" },
];

const THEMES = ["system", "light", "dark"] as const;
type ThemeChoice = (typeof THEMES)[number];

function readChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {
    /* private mode */
  }
  return "system";
}

export function LandingNav({ installHref }: { installHref: string }) {
  const [choice, setChoice] = useState<ThemeChoice>("system");
  const [pastHero, setPastHero] = useState(false);
  const [open, setOpen] = useState(false);
  const [showScroll, setShowScroll] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setPastHero(y > window.innerHeight * 0.55);
      setShowScroll(y < 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sync = () => setChoice(readChoice());
    sync();
    window.addEventListener("reviewradar-theme", sync);
    return () => window.removeEventListener("reviewradar-theme", sync);
  }, []);

  return (
    <>
      <nav
        aria-label="Primary"
        className={`fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 border px-3 py-2 shadow-[0_10px_30px_rgb(23_20_15_/_0.12)] ${
          pastHero ? "max-w-[min(920px,calc(100%-2rem))]" : ""
        } rounded-full border-border bg-white text-ink dark:bg-[#0B0B0C]`}
      >
        <Link href="/" className="flex items-center gap-2 px-2 font-display text-[15px] font-bold tracking-tight">
          <RadarMark className="h-5 w-5" />
          <span className="hidden sm:inline">{BRAND}</span>
        </Link>
        {pastHero ? (
          <div className="hidden items-center gap-3 md:flex">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-[13px] text-muted-foreground hover:text-foreground">
                {l.label}
              </a>
            ))}
          </div>
        ) : null}
        <button type="button" className="md:hidden rounded-full px-2 text-[13px]" aria-expanded={open} aria-label="Open section menu" onClick={() => setOpen((v) => !v)}>
          Menu
        </button>
        <a
          href={installHref}
          target="_blank"
          rel="noopener noreferrer"
          className="eyebrow rounded-full bg-primary px-4 py-2 text-[13px] text-primary-foreground"
        >
          Sign up
        </a>
        <button type="button" data-theme-cycle="" className="rounded-full px-2 text-[12px]" aria-label={`Theme ${choice}`}>
          {choice === "light" ? "Light" : choice === "dark" ? "Dark" : "Auto"}
        </button>
      </nav>
      {open ? (
        <div className="fixed bottom-20 left-1/2 z-50 w-[min(280px,calc(100%-2rem))] -translate-x-1/2 rounded-2xl border border-border bg-white p-3 dark:bg-[#0B0B0C] md:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-14" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </div>
      ) : null}
      {showScroll ? (
        <a
          href="#how"
          aria-label="Scroll to how it works"
          className="fixed bottom-4 right-4 z-50 grid h-11 w-11 place-items-center rounded-2xl border border-border bg-white text-ink dark:bg-[#0B0B0C]"
        >
          ↓
        </a>
      ) : null}
    </>
  );
}
