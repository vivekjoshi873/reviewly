import Link from "next/link";
import { RadarMark } from "@/components/radar-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function EmptyState({
  title,
  actionHref,
  actionLabel,
}: {
  title: string;
  actionHref: string;
  actionLabel: string;
}) {
  return (
    <Card className="flex flex-col items-center gap-4 px-6 py-16 text-center">
      <RadarMark className="h-16 w-16 text-primary" />
      <p className="max-w-sm text-14 text-muted-foreground">{title}</p>
      <Button asChild>
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    </Card>
  );
}

export function ErrorState({ message, id, onRetry }: { message: string; id?: string; onRetry?: () => void }) {
  return (
    <Card className="flex flex-col items-start gap-3 p-6">
      <p className="text-14">{message}</p>
      {id ? <p className="font-mono text-12 text-muted-foreground">error {id}</p> : null}
      {onRetry ? (
        <Button type="button" variant="outline" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </Card>
  );
}

export { Skeleton };
