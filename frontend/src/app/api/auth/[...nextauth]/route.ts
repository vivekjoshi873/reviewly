import { Auth } from "@auth/core";
import { NextRequest } from "next/server";
import { authConfig } from "@/auth";

export const dynamic = "force-dynamic";

async function toAuthRequest(req: NextRequest): Promise<Request> {
  const url = new URL(req.url);
  url.searchParams.delete("iss");
  const headers = new Headers(req.headers);
  headers.delete("content-length");
  if (req.method === "GET" || req.method === "HEAD") {
    return new Request(url, { method: req.method, headers });
  }
  return new Request(url, { method: req.method, headers, body: await req.text() });
}

async function handle(req: NextRequest) {
  const session = req.nextUrl.pathname.endsWith("/session");
  try {
    const res = await Auth(await toAuthRequest(req), authConfig);
    const json = res.headers.get("content-type")?.includes("json") ?? false;
    if (session && (!res.ok || !json)) {
      console.error("auth session unavailable", res.status);
      return Response.json(null);
    }
    return res;
  } catch (error) {
    console.error("auth route failed", error instanceof Error ? error.name : "Error");
    if (session) return Response.json(null);
    return Response.json({ error: "auth_unavailable" }, { status: 500 });
  }
}

export function GET(req: NextRequest) {
  return handle(req);
}

export function POST(req: NextRequest) {
  return handle(req);
}
