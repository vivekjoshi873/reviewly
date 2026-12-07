"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { setTheme } = useTheme();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const openPalette = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("rr-cmdk", openPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("rr-cmdk", openPalette);
    };
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-24 translate-y-0 p-2 sm:max-w-lg">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <Command label="Command palette" className="text-13">
          <Command.Input
            autoFocus
            placeholder="Jump to a page, repo, or review"
            className="w-full rounded-md border border-input bg-secondary px-3 py-2 outline-none"
          />
          <Command.List className="mt-2 max-h-80 overflow-auto">
            <Command.Empty className="px-3 py-4 text-muted-foreground">No matches</Command.Empty>
            <Command.Group heading="Go" className="px-1 py-1 text-12 text-muted-foreground">
              {["/overview", "/reviews", "/repos", "/settings"].map((href) => (
                <Command.Item
                  key={href}
                  onSelect={() => go(href)}
                  className="cursor-pointer rounded-md px-3 py-2 capitalize aria-selected:bg-secondary"
                >
                  {href.slice(1)}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Theme" className="px-1 py-1 text-12 text-muted-foreground">
              <Command.Item
                onSelect={() => {
                  const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
                  document.documentElement.setAttribute("data-theme", next);
                  document.documentElement.style.colorScheme = next;
                  localStorage.setItem("theme", next);
                  setTheme(next);
                  setOpen(false);
                }}
                className="cursor-pointer rounded-md px-3 py-2 aria-selected:bg-secondary"
              >
                Toggle theme
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
