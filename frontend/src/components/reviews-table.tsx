"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type VisibilityState,
} from "@tanstack/react-table";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { SeverityBadge, StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { duration, timeAgo, usd } from "@/lib/format";
import type { Review } from "@/lib/schemas";

export function ReviewsTable({
  items,
  total,
  limit,
  offset,
}: {
  items: Review[];
  total: number;
  limit: number;
  offset: number;
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [visibility, setVisibility] = useState<VisibilityState>({});

  const columns = useMemo<ColumnDef<Review>[]>(
    () => [
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => <StatusPill status={String(getValue())} />,
      },
      { accessorKey: "repo", header: "Repo" },
      {
        accessorKey: "title",
        header: "Pull request",
        cell: ({ row }) => (
          <span>
            {row.original.title || "Untitled"}{" "}
            <span className="text-muted-foreground">#{row.original.pr_number}</span>
          </span>
        ),
      },
      { accessorKey: "author", header: "Author" },
      {
        id: "findings",
        header: "Findings",
        cell: ({ row }) => {
          const sev = row.original.findings_by_severity ?? {};
          return (
            <span className="flex flex-wrap gap-2">
              {Object.entries(sev)
                .filter(([, n]) => n)
                .map(([k, n]) => (
                  <span key={k} className="flex items-center gap-1">
                    <SeverityBadge severity={k} />
                    <span className="tabular text-12">{n}</span>
                  </span>
                ))}
              {!Object.values(sev).some(Boolean) ? <span className="text-muted-foreground">0</span> : null}
            </span>
          );
        },
      },
      {
        accessorKey: "latency_ms",
        header: "Duration",
        cell: ({ getValue }) => <span className="tabular">{duration(Number(getValue()))}</span>,
      },
      {
        accessorKey: "cost_usd",
        header: "Cost",
        cell: ({ getValue }) => <span className="tabular">{usd(Number(getValue()))}</span>,
      },
      {
        id: "when",
        header: "When",
        cell: ({ row }) => (
          <span suppressHydrationWarning>{timeAgo(row.original.ended_at ?? row.original.started_at)}</span>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: items,
    columns,
    state: { columnVisibility: visibility },
    onColumnVisibilityChange: setVisibility,
    getCoreRowModel: getCoreRowModel(),
  });

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "offset") next.delete("offset");
    router.push(`${path}?${next.toString()}`);
  };

  return (
    <div className="space-y-3">
      <form className="flex flex-wrap gap-2" onSubmit={(e) => e.preventDefault()}>
        <Input
          defaultValue={sp.get("q") ?? ""}
          placeholder="Search title, repo, author"
          className="max-w-xs"
          onBlur={(e) => setParam("q", e.target.value)}
          aria-label="Search reviews"
        />
        <Select value={sp.get("status") ?? "all"} onValueChange={(v) => setParam("status", v === "all" ? "" : v)}>
          <SelectTrigger className="w-40" aria-label="Filter status">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {["queued", "running", "completed", "failed", "skipped"].map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </form>
      <div className="hidden rounded-lg border border-border md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="cursor-pointer" onClick={() => router.push(`/reviews/${row.original.id}`)}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="grid gap-3 md:hidden">
        {items.map((r) => (
          <Link key={r.id} href={`/reviews/${r.id}`}>
            <Card className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-14">{r.title}</p>
                <StatusPill status={r.status} />
              </div>
              <p className="mt-1 text-12 text-muted-foreground" suppressHydrationWarning>
                {r.repo} · {r.author} · {timeAgo(r.ended_at ?? r.started_at)}
              </p>
            </Card>
          </Link>
        ))}
      </div>
      <div className="flex items-center justify-between text-12 text-muted-foreground">
        <span className="tabular">
          {offset + 1}–{Math.min(offset + limit, total)} of {total}
        </span>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={offset === 0} onClick={() => setParam("offset", String(Math.max(0, offset - limit)))}>
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={offset + limit >= total}
            onClick={() => setParam("offset", String(offset + limit))}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
