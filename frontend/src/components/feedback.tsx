"use client";

import { Button } from "@/components/ui";
import { useState } from "react";

export function FeedbackButtons({ id }: { id: number }) {
  const [value, setValue] = useState<"up" | "down" | null>(null);
  return (
    <div className="mt-3 flex gap-2">
      <Button
        type="button"
        variant={value === "up" ? "primary" : "ghost"}
        aria-label={`Mark finding ${id} helpful`}
        onClick={() => setValue("up")}
      >
        Helpful
      </Button>
      <Button
        type="button"
        variant={value === "down" ? "danger" : "ghost"}
        aria-label={`Mark finding ${id} unhelpful`}
        onClick={() => setValue("down")}
      >
        Not helpful
      </Button>
    </div>
  );
}
