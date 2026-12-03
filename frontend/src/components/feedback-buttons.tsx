"use client";

import { useMutation } from "@tanstack/react-query";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { sendFeedback } from "@/lib/api";
import { cn } from "@/lib/utils";

export function FeedbackButtons({
  findingId,
  installationId,
  initial,
  headers,
}: {
  findingId: number;
  installationId: number;
  initial?: string | null;
  headers: Record<string, string>;
}) {
  const [value, setValue] = useState(initial ?? null);
  const mutation = useMutation({
    mutationFn: (next: "up" | "down") => sendFeedback(findingId, installationId, next, headers),
    onMutate: (next) => setValue(next),
    onError: () => {
      setValue(initial ?? null);
      toast.error("Could not save feedback");
    },
    onSuccess: () => toast.success("Feedback saved"),
  });

  return (
    <div className="flex gap-1">
      {(["up", "down"] as const).map((v) => {
        const Icon = v === "up" ? ThumbsUp : ThumbsDown;
        return (
          <button
            key={v}
            type="button"
            aria-label={v === "up" ? "Helpful" : "Not helpful"}
            className={cn(
              "rounded-md border border-border p-1.5 text-muted-foreground",
              value === v && "border-primary text-primary",
            )}
            onClick={() => mutation.mutate(v)}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        );
      })}
    </div>
  );
}
