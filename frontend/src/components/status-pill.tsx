import { AlertCircle, Ban, CheckCircle2, CircleDashed, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const MAP = {
  queued: { label: "Queued", Icon: CircleDashed, className: "text-muted-foreground" },
  running: { label: "Running", Icon: Loader2, className: "text-primary" },
  completed: { label: "Completed", Icon: CheckCircle2, className: "text-primary" },
  failed: { label: "Failed", Icon: AlertCircle, className: "text-critical" },
  skipped: { label: "Skipped", Icon: Ban, className: "text-muted-foreground" },
} as const;

export function StatusPill({ status }: { status: string }) {
  const meta = MAP[status as keyof typeof MAP] ?? MAP.queued;
  const Icon = meta.Icon;
  return (
    <Badge variant="outline" className={cn("font-medium", meta.className)}>
      <Icon className={cn("h-3.5 w-3.5", status === "running" && "pulse-dot")} strokeWidth={1.5} />
      {meta.label}
    </Badge>
  );
}

export function SeverityBadge({ severity }: { severity: string }) {
  const map: Record<string, { label: string; className: string }> = {
    critical: { label: "Critical", className: "text-critical" },
    warning: { label: "Warning", className: "text-warning" },
    suggestion: { label: "Suggestion", className: "text-suggestion" },
  };
  const meta = map[severity] ?? { label: severity, className: "text-muted-foreground" };
  return (
    <span className={cn("inline-flex items-center gap-1 text-12 font-medium", meta.className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {meta.label}
    </span>
  );
}
