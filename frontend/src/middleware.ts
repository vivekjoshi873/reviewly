import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC = new Set(["/", "/login", "/unauthorized", "/installed"]);

export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/auth/callback/github") && req.nextUrl.searchParams.has("iss")) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("iss");
    return NextResponse.rewrite(url);
  }
  // Seed data is allowed; the dashboard still requires a session except in Playwright.
  if (process.env.E2E_BYPASS_AUTH === "true" && process.env.NODE_ENV !== "production") {
    return NextResponse.next();
  }
  const { pathname } = req.nextUrl;
  if (PUBLIC.has(pathname) || pathname.startsWith("/api/auth")) return NextResponse.next();
  const session =
    req.cookies.get("authjs.session-token") ?? req.cookies.get("__Secure-authjs.session-token");
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/overview/:path*",
    "/reviews/:path*",
    "/repos/:path*",
    "/settings/:path*",
    "/api/auth/callback/github",
  ],
};
