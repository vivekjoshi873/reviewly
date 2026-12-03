import { SeverityBadge } from "@/components/status-pill";

export function PrCommentCard() {
  return (
    <article className="card overflow-hidden text-left">
      <header className="flex items-center gap-2 border-b border-border bg-surface-2 px-4 py-2 text-12 text-muted-foreground">
        <span className="font-medium text-ink">reviewradar</span>
        commented on <span className="font-mono">app.py</span>
      </header>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <SeverityBadge severity="critical" />
          <span className="text-12 text-muted-foreground">security · confidence 91%</span>
        </div>
        <p className="text-14">SQL interpolation on an added line. Bind the parameter instead of formatting the query.</p>
        <pre className="rounded-md bg-surface-2 p-3 font-mono text-12">
          <span className="text-critical">- cursor.execute(f&quot;SELECT * FROM users WHERE id=&#123;user_id&#125;&quot;)</span>
          {"\n"}
          <span className="text-primary">+ cursor.execute(&quot;SELECT * FROM users WHERE id = %s&quot;, (user_id,))</span>
        </pre>
      </div>
    </article>
  );
}
