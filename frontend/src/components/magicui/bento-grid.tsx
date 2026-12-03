import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function BentoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>{children}</div>;
}

export function BentoCard({
  name,
  description,
  icon,
  className,
}: {
  name: string;
  description: string;
  icon: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "card group relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <div className="text-primary">{icon}</div>
      <h3 className="mt-3 text-14 font-medium">{name}</h3>
      <p className="mt-1 text-13 text-muted-foreground">{description}</p>
    </article>
  );
}
