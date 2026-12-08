import { codeToTokens } from "shiki";

const SAMPLE = `ignore_paths:
  - "dist/**"
severity_threshold: warning
team_rules: >
  Prefer parameterized SQL.`;

const APPLIED = [
  ["Ignore", "dist/**"],
  ["Threshold", "warning"],
  ["Rule", "Prefer parameterized SQL"],
] as const;

export async function YmlSample() {
  const result = await codeToTokens(SAMPLE, { lang: "yaml", theme: "github-dark" });
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid sm:grid-cols-2">
        <div className="min-w-0 border-b border-border sm:border-b-0 sm:border-r">
          <p className="border-b border-border px-4 py-2 font-mono text-12 text-muted-foreground">.reviewradar.yml</p>
          <pre className="whitespace-pre-wrap break-words bg-[#141416] p-4 font-mono text-12 leading-6 text-[#F5F5F4]">
            <code>
              {result.tokens.map((line, i) => (
                <span key={i} className="block">
                  {line.map((tok, j) => (
                    <span key={j} style={{ color: tok.color }}>
                      {tok.content}
                    </span>
                  ))}
                </span>
              ))}
            </code>
          </pre>
        </div>
        <div className="p-4">
          <p className="text-13 font-medium">What the review uses</p>
          <dl className="mt-3 space-y-3">
            {APPLIED.map(([label, value]) => (
              <div key={label}>
                <dt className="text-12 text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-mono text-13">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
