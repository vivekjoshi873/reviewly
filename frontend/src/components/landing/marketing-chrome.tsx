"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Menu, Moon, Sun } from "lucide-react";
import { RadarMark } from "@/components/radar-mark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#security", label: "Security" },
  { href: "#benchmark", label: "Benchmark" },
  { href: "https://github.com", label: "GitHub", external: true },
];

export function MarketingHeader({ githubHref, installHref }: { githubHref: string; installHref: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [themeReady, setThemeReady] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setThemeReady(true);
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b",
        scrolled ? "border-border bg-background/80 backdrop-blur-md" : "border-transparent bg-background/60 backdrop-blur-sm",
      )}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-primary">
          <RadarMark className="h-6 w-6" />
          <span className="text-13 font-medium text-foreground">{BRAND}</span>
        </Link>
        <nav className="hidden items-center gap-5 text-13 text-muted-foreground lg:flex" aria-label="Marketing">
          {LINKS.map((l) =>
            l.external ? (
              <a
                key={l.href}
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                {l.label}
              </a>
            ) : (
              <a key={l.href} href={l.href} className="hover:text-foreground">
                {l.label}
              </a>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Toggle theme"
            data-theme-toggle=""
            onClick={(e) => {
              e.stopPropagation();
              const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
              document.documentElement.setAttribute("data-theme", next);
              document.documentElement.style.colorScheme = next;
              localStorage.setItem("theme", next);
              setTheme(next);
            }}
          >
            {!themeReady || resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild size="sm">
            <a href={installHref} target="_blank" rel="noopener noreferrer">
              Install on GitHub
            </a>
          </Button>
          <Button type="button" size="icon" variant="ghost" className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <nav className="mt-8 flex flex-col gap-4 text-16" aria-label="Mobile">
            {LINKS.filter((l) => !l.external).map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
            <a href={githubHref} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <Link href="/login" onClick={() => setOpen(false)}>
              Log in
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}

export function MarketingFooter({ githubHref }: { githubHref: string }) {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 text-13 font-medium">
            <RadarMark className="h-5 w-5 text-primary" /> {BRAND}
          </p>
          <p className="mt-2 text-13 text-muted-foreground">Quiet reviews for GitHub pull requests.</p>
        </div>
        <div>
          <p className="text-12 uppercase tracking-wide text-muted-foreground">Product</p>
          <ul className="mt-2 space-y-1 text-13">
            <li>
              <a href="#features">Features</a>
            </li>
            <li>
              <a href="#benchmark">Benchmark</a>
            </li>
            <li>
              <a href="#install">Install</a>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-12 uppercase tracking-wide text-muted-foreground">Resources</p>
          <ul className="mt-2 space-y-1 text-13">
            <li>
              <a href={githubHref} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href="#security">Security</a>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
            <li>
              <Link href="/terms">Terms</Link>
            </li>
            <li>
              <Link href="/login">Log in</Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-border px-4 py-6 text-center text-12 text-muted-foreground">
        Privacy and terms follow your GitHub App install. Security contact: open an issue on the repository.
      </p>
    </footer>
  );
}
