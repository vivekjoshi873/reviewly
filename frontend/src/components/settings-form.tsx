"use client";

import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { purgeInstallation, saveSettings } from "@/lib/api";
import type { Settings } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const formSchema = z.object({
  team_rules: z.string().max(2000),
  severity_threshold: z.enum(["critical", "warning", "suggestion"]),
  categories: z.array(z.string()),
  ignore_paths: z.array(z.string()),
  fork_pr_policy: z.string(),
});

const GLOB_OK = /^[\w./\-*?[\]]+$/;

export function SettingsForm({
  initial,
  repoId,
  installationId,
  headers,
}: {
  initial: Settings;
  repoId: number;
  installationId: number;
  headers: Record<string, string>;
}) {
  const [values, setValues] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState("");
  const [tag, setTag] = useState("");

  const update = (patch: Partial<Settings>) => {
    setValues((v) => ({ ...v, ...patch }));
    setDirty(true);
  };

  const save = async () => {
    const parsed = formSchema.safeParse(values);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[issue.path.join(".")] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    try {
      await saveSettings(repoId, { ...values, installation_id: installationId }, headers);
      setDirty(false);
      toast.success("Settings saved");
    } catch {
      toast.error("Could not save settings");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Team rules</CardTitle>
          <CardDescription>Plain English, sent with the redacted diff. Max 2000 characters.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
        <Textarea
          value={values.team_rules}
          onChange={(e) => update({ team_rules: e.target.value.slice(0, 2000) })}
          rows={5}
        />
        <p className="text-right text-12 text-muted-foreground tabular">{values.team_rules.length}/2000</p>
        {errors.team_rules ? <p className="text-12 text-critical">{errors.team_rules}</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Severity threshold</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
        <Slider
          min={0}
          max={2}
          step={1}
          value={[["suggestion", "warning", "critical"].indexOf(values.severity_threshold)]}
          onValueChange={(v) =>
            update({ severity_threshold: ["suggestion", "warning", "critical"][v[0] ?? 0] })
          }
          aria-label="Severity threshold"
        />
        <p className="text-13 capitalize">{values.severity_threshold}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {["bug", "security", "performance", "maintainability"].map((c) => {
            const on = values.categories.includes(c);
            return (
              <Label key={c} className="flex items-center gap-2 font-normal">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    update({
                      categories: on ? values.categories.filter((x) => x !== c) : [...values.categories, c],
                    })
                  }
                />
                {c}
              </Label>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ignored paths</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {values.ignore_paths.map((p) => (
            <Badge
              key={p}
              variant="outline"
              className="cursor-pointer font-mono"
              onClick={() => update({ ignore_paths: values.ignore_paths.filter((x) => x !== p) })}
            >
              {p} ×
            </Badge>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!GLOB_OK.test(tag) || tag.includes("**/**/**")) {
              setErrors({ ignore_paths: "Use a simple glob such as dist/**" });
              return;
            }
            update({ ignore_paths: [...values.ignore_paths, tag] });
            setTag("");
          }}
          className="flex gap-2"
        >
          <Input
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className="font-mono"
            placeholder="vendor/**"
            aria-label="Add ignore glob"
          />
          <Button type="submit" variant="outline">
            Add
          </Button>
        </form>
        {errors.ignore_paths ? <p className="text-12 text-critical">{errors.ignore_paths}</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fork pull requests</CardTitle>
        </CardHeader>
        <CardContent>
        <Select value={values.fork_pr_policy ?? "skip"} onValueChange={(v) => update({ fork_pr_policy: v })}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="skip">Skip forks</SelectItem>
            <SelectItem value="review">Review forks</SelectItem>
          </SelectContent>
        </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Budget</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
        <p className="text-13 tabular text-muted-foreground">
          {values.usage_usd ?? 0} / {values.daily_budget_usd ?? 5} USD today (read-only)
        </p>
        <div className="h-1 rounded bg-secondary">
          <div
            className="h-1 rounded bg-primary"
            style={{
              width: `${Math.min(100, ((values.usage_usd ?? 0) / (values.daily_budget_usd || 1)) * 100)}%`,
            }}
          />
        </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data retention</CardTitle>
          <CardDescription>
            Reviews and findings are stored until you purge this installation. Type DELETE to confirm.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
        <Input
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          aria-label="Type DELETE to confirm"
        />
        <Button
          type="button"
          variant="destructive"
          disabled={confirm !== "DELETE"}
          onClick={async () => {
            try {
              await purgeInstallation(installationId, headers);
              toast.success("Installation data purged");
            } catch {
              toast.error("Could not delete data");
            }
          }}
        >
          Delete my data
        </Button>
        </CardContent>
      </Card>

      {dirty ? (
        <Card className="sticky bottom-4 flex flex-row items-center justify-between p-4">
          <p className="text-13">Unsaved changes</p>
          <Button type="button" onClick={save}>
            Save
          </Button>
        </Card>
      ) : null}
    </div>
  );
}
