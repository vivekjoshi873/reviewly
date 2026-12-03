import { SettingsForm } from "@/components/settings-form";
import { getSettings, listRepos } from "@/lib/api";
import { apiHeaders } from "@/lib/session";

export default async function SettingsPage() {
  const headers = await apiHeaders();
  const repos = await listRepos(headers);
  const repo = repos[0];
  const settings = await getSettings(repo?.id ?? 1, repo?.installation_id ?? 1, headers);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-20 font-medium">Settings</h1>
        <p className="text-13 text-muted-foreground">
          Applies to {repo?.full_name ?? "the selected repository"}. Values are validated before they reach the API.
        </p>
      </div>
      <SettingsForm
        initial={settings}
        repoId={repo?.id ?? 1}
        installationId={repo?.installation_id ?? 1}
        headers={headers}
      />
    </div>
  );
}
