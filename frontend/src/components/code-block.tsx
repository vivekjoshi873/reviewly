import { sanitizeText } from "@/lib/sanitize";

export function CodeBlock({
  code,
  highlight,
  language = "python",
}: {
  code: string;
  highlight?: number;
  language?: string;
}) {
  const lines = sanitizeText(code).split("\n");
  return (
    <pre className="overflow-x-auto rounded-md border border-border bg-surface-2 p-3 font-mono text-12 leading-6">
      <code data-language={language}>
        {lines.map((line, i) => (
          <span
            key={i}
            className={`block ${highlight === i + 1 ? "bg-[var(--diff-del)]" : ""}`}
          >
            <span className="mr-3 inline-block w-6 text-right text-muted-foreground tabular">{i + 1}</span>
            {line || " "}
          </span>
        ))}
      </code>
    </pre>
  );
}

export function DiffBlock({ before, after }: { before: string; after: string }) {
  return (
    <div className="overflow-hidden rounded-md border border-border font-mono text-12">
      <pre className="bg-[var(--diff-del)] px-3 py-2 text-critical">- {sanitizeText(before)}</pre>
      <pre className="bg-[var(--diff-add)] px-3 py-2 text-primary">+ {sanitizeText(after)}</pre>
    </div>
  );
}
