import { codeToTokens } from "shiki";

const SAMPLE = `ignore_paths:
  - "dist/**"
severity_threshold: warning
team_rules: Prefer parameterized SQL.`;

export async function YmlSample() {
  const result = await codeToTokens(SAMPLE, { lang: "yaml", theme: "github-dark" });
  return (
    <pre className="overflow-x-auto rounded-xl border border-border bg-[#0d1117] p-4 font-mono text-12 leading-6">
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
  );
}
