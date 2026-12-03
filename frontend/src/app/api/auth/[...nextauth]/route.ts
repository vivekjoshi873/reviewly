import { handlers } from "@/auth";
import { NextRequest } from "next/server";

function withoutGithubIss(req: NextRequest): NextRequest {
  const url = new URL(req.url);
  if (!url.searchParams.has("iss")) return req;
  url.searchParams.delete("iss");
  return new NextRequest(url, req);
}

export async function GET(req: NextRequest) {
  return handlers.GET(withoutGithubIss(req));
}

export async function POST(req: NextRequest) {
  return handlers.POST(withoutGithubIss(req));
}
