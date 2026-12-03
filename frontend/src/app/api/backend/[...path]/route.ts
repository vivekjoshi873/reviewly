import { auth } from "@/auth";
import { apiHeaders } from "@/lib/session";
import { type NextRequest } from "next/server";

async function forward(req: NextRequest, path: string[]) {
  if (process.env.NEXT_PUBLIC_USE_SEED === "true") {
    return Response.json({ ok: true, seed: true });
  }
  const session = await auth();
  if (!session?.user?.githubId && process.env.E2E_BYPASS_AUTH !== "true") {
    return Response.json({ detail: "unauthenticated" }, { status: 401 });
  }
  const api = process.env.API_BASE_URL ?? "";
  if (!api) {
    return Response.json({ detail: "API_BASE_URL is not set" }, { status: 503 });
  }
  const headers = await apiHeaders();
  const dest = `${api}/${path.join("/")}${req.nextUrl.search}`;
  const res = await fetch(dest, {
    method: req.method,
    headers: {
      ...headers,
      Accept: "application/json",
      "Content-Type": req.headers.get("content-type") || "application/json",
    },
    body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.text(),
    cache: "no-store",
  });
  const text = await res.text();
  return new Response(text, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") || "application/json" },
  });
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
export async function POST(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
export async function PATCH(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
export async function PUT(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
