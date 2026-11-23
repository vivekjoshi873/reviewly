import { Card, Nav } from "@/components/ui";
import { getSettings } from "@/lib/api";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Repository rules</h1>
        <p className="mt-2 text-sm text-muted">
          These values are schema-validated. The GitHub App still prefers `.reviewradar.yml` from
          the PR base branch when present.
        </p>
        <Card className="mt-6 space-y-4">
          <label className="block text-sm">
            Team rules
            <textarea
              className="mt-1 w-full rounded-md border border-line bg-canvas p-2"
              defaultValue={settings.team_rules}
              rows={4}
              maxLength={2000}
            />
          </label>
          <label className="block text-sm">
            Severity threshold
            <select
              className="mt-1 w-full rounded-md border border-line bg-canvas p-2"
              defaultValue={settings.severity_threshold}
            >
              <option value="critical">critical</option>
              <option value="warning">warning</option>
              <option value="suggestion">suggestion</option>
            </select>
          </label>
          <label className="block text-sm">
            Ignored paths (one glob per line)
            <textarea
              className="mt-1 w-full rounded-md border border-line bg-canvas p-2 font-mono"
              defaultValue={settings.ignore_paths.join("\n")}
              rows={3}
            />
          </label>
          <fieldset className="text-sm">
            <legend>Categories</legend>
            {["bug", "security", "performance", "maintainability"].map((c) => (
              <label key={c} className="mr-4 mt-2 inline-flex items-center gap-2">
                <input type="checkbox" defaultChecked={settings.categories.includes(c)} />
                {c}
              </label>
            ))}
          </fieldset>
        </Card>
      </main>
    </>
  );
}
