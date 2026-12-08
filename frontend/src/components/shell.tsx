"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { signOut, useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import {
  BookMarked,
  ChevronsLeft,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  GitPullRequest,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RadarMark } from "@/components/radar-mark";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

const CommandPalette = dynamic(() => import("@/components/command-palette").then((m) => m.CommandPalette), {
  ssr: false,
});

const NAV = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/reviews", label: "Reviews", icon: GitPullRequest },
  { href: "/repos", label: "Repos", icon: BookMarked },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavLinks({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-1 px-2" aria-label="Primary">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = path.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-2 text-13 transition-colors",
              active ? "bg-secondary text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.5} />
            {!collapsed ? item.label : <span className="sr-only">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { setTheme, resolvedTheme } = useTheme();
  const session = useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [help, setHelp] = useState(false);
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    setThemeReady(true);
    const stored = localStorage.getItem("rr-sidebar");
    if (stored === "1") setCollapsed(true);
  }, []);

  const toggle = () => {
    setCollapsed((v) => {
      localStorage.setItem("rr-sidebar", v ? "0" : "1");
      return !v;
    });
  };

  const crumb = NAV.find((n) => path.startsWith(n.href))?.label ?? BRAND;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <CommandPalette />
      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Keyboard</DialogTitle>
          </DialogHeader>
          <ul className="mt-3 space-y-2 text-13 text-muted-foreground">
            <li>⌘/Ctrl+K command palette</li>
            <li>? this dialog</li>
            <li>Esc close</li>
          </ul>
        </DialogContent>
      </Dialog>
      <div className="flex">
        <aside
          className={cn(
            "hidden min-h-screen flex-col border-r border-border bg-card md:flex",
            collapsed ? "w-16" : "w-56",
          )}
        >
          <Link href="/" className="flex items-center gap-2 px-3 py-4 text-primary">
            <RadarMark className="h-6 w-6" />
            {!collapsed ? <span className="text-13 font-medium tracking-tight text-foreground">{BRAND}</span> : null}
          </Link>
          <p className={cn("px-3 pb-2 text-12 text-muted-foreground", collapsed && "sr-only")}>
            {session.data?.user?.login ? "signed in" : "workspace"}
          </p>
          <NavLinks collapsed={collapsed} />
          <Separator />
          <div className="space-y-1 p-2">
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start"
              aria-label="Toggle theme"
              onClick={() => {
                const next = resolvedTheme === "dark" ? "light" : "dark";
                document.documentElement.setAttribute("data-theme", next);
                document.documentElement.classList.toggle("dark", next === "dark");
                document.documentElement.style.colorScheme = next;
                try {
                  localStorage.setItem("theme", next);
                } catch {
                  /* private mode */
                }
                setTheme(next);
              }}
            >
              {!themeReady || resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
              {!collapsed ? "Theme" : null}
            </Button>
            <Button type="button" variant="ghost" className="w-full justify-start" onClick={toggle} aria-label="Collapse sidebar">
              <ChevronsLeft className={cn("h-4 w-4", collapsed && "rotate-180")} strokeWidth={1.5} />
              {!collapsed ? "Collapse" : null}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className={cn("w-full justify-start text-12", collapsed && "sr-only")}>
                  {session.data?.user?.login ?? "demo"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onSelect={() => signOut()}>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </aside>
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
            <div className="flex items-center gap-2">
              <Button type="button" size="icon" variant="ghost" className="md:hidden" aria-label="Open menu" onClick={() => setMobile(true)}>
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </Button>
              <nav aria-label="Breadcrumb" className="text-13 text-muted-foreground">
                {crumb}
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.dispatchEvent(new Event("rr-cmdk"))}
                aria-label="Open search"
              >
                <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden rounded border border-border px-1 font-mono text-12 sm:inline">⌘K</kbd>
              </Button>
              <Button type="button" size="icon" variant="outline" aria-label="Keyboard shortcuts" onClick={() => setHelp(true)}>
                ?
              </Button>
            </div>
          </header>
          <Sheet open={mobile} onOpenChange={setMobile}>
            <SheetContent>
              <Button type="button" variant="ghost" className="mb-4" onClick={() => setMobile(false)}>
                Close
              </Button>
              <NavLinks onNavigate={() => setMobile(false)} />
            </SheetContent>
          </Sheet>
          <main id="content" className="flex-1 p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
