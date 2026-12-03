"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { toggleRepo } from "@/lib/api";
import { Switch } from "@/components/ui/switch";

export function RepoToggle({
  repoId,
  installationId,
  initial,
  headers,
}: {
  repoId: number;
  installationId: number;
  initial: boolean;
  headers: Record<string, string>;
}) {
  const [on, setOn] = useState(initial);
  const mutation = useMutation({
    mutationFn: (enabled: boolean) => toggleRepo(repoId, installationId, enabled, headers),
    onMutate: (enabled) => setOn(enabled),
    onError: () => {
      setOn((v) => !v);
      toast.error("Could not update repo");
    },
    onSuccess: (data) => toast.success(data.enabled ? "Reviews enabled" : "Reviews paused"),
  });
  return (
    <Switch
      checked={on}
      onCheckedChange={(v) => mutation.mutate(v)}
      aria-label="Enable reviews"
    />
  );
}
