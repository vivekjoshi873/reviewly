import { RadarMark } from "@/components/radar-mark";
import { SeverityBadge } from "@/components/status-pill";

export function GithubThread({
  file = "app.py",
  title = "SQL interpolation on an added line",
  before = 'cursor.execute(f"SELECT * FROM users WHERE id={user_id}")',
  after = 'cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))',
}: {
  file?: string;
  title?: string;
  before?: string;
  after?: string;
}) {
  return (
    <article className="overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] text-left shadow-2xl shadow-black/40">
      <header className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-12 text-zinc-400">
        <RadarMark className="h-5 w-5 text-primary" />
        <span className="font-medium text-zinc-200">reviewradar</span>
        <span className="rounded border border-white/10 px-1.5 py-px text-[10px] uppercase tracking-wide">bot</span>
        commented on <span className="font-mono text-zinc-300">{file}</span>
      </header>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <SeverityBadge severity="critical" />
          <span className="text-12 text-zinc-500">security</span>
        </div>
        <p className="text-[15px] text-zinc-100">{title}</p>
        <p className="text-13 text-zinc-400">Bind the parameter instead of formatting the query.</p>
        <div className="overflow-hidden rounded-md border border-white/10 font-mono text-12">
          <div className="bg-[#3d1619] px-3 py-1.5 text-[#ffa198]">- {before}</div>
          <div className="bg-[#16321f] px-3 py-1.5 text-[#7ee787]">+ {after}</div>
        </div>
        <div className="flex justify-end">
          <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-12 text-zinc-200">
            Commit suggestion
          </span>
        </div>
      </div>
    </article>
  );
}
