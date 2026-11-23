import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-lg border border-line bg-card p-4 shadow-sm", className)}
      {...props}
    />
  );
}

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-accent text-white hover:opacity-90",
    ghost: "border border-line bg-card hover:bg-zinc-50 dark:hover:bg-zinc-800",
    danger: "bg-red-600 text-white",
  } as const;
  return (
    <button
      className={cn("rounded-md px-3 py-2 text-sm font-medium", styles[variant], className)}
      {...props}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-line", className)} aria-hidden />;
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <Card className="text-center">
      <h2 className="text-base font-medium">{title}</h2>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </Card>
  );
}

export function ErrorState({ onRetry, message }: { onRetry?: () => void; message: string }) {
  return (
    <Card role="alert">
      <p className="text-sm">{message}</p>
      {onRetry ? (
        <Button className="mt-3" type="button" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </Card>
  );
}

export function SeverityBadge({ severity }: { severity: string }) {
  const map: Record<string, string> = {
    critical: "text-red-700 bg-red-50 border-red-200",
    warning: "text-amber-800 bg-amber-50 border-amber-200",
    suggestion: "text-blue-800 bg-blue-50 border-blue-200",
  };
  const icon: Record<string, string> = {
    critical: "■",
    warning: "▲",
    suggestion: "●",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium",
        map[severity] ?? "border-line",
      )}
    >
      <span aria-hidden>{icon[severity] ?? "●"}</span>
      {severity}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span className="rounded-md border border-line px-2 py-0.5 text-xs capitalize text-muted">
      {status}
    </span>
  );
}

export function Nav() {
  const links = [
    ["Overview", "/overview"],
    ["Repos", "/repos"],
    ["Reviews", "/reviews"],
    ["Settings", "/settings"],
  ] as const;
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <a href="/" className="font-medium">
          ReviewRadar
        </a>
        <nav className="flex gap-4 text-sm">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-muted hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
