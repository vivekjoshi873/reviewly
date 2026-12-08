import { RadarMark } from "@/components/radar-mark";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { signIn } from "@/auth";
import { safeNext } from "@/lib/safe-next";
import { BRAND } from "@/lib/brand";
import Link from "next/link";

function githubOAuthReady() {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  const id = process.env.GITHUB_OAUTH_ID;
  const key = process.env.GITHUB_OAUTH_SECRET;
  return Boolean(secret && id && key);
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const next = safeNext((await searchParams).from);
  const oauth = githubOAuthReady();
  const afterInstall = next === "/repos";

  return (
    <main id="content" className="relative flex min-h-screen flex-col items-center justify-center px-4">
      <div className="pointer-events-none absolute inset-0 aurora" aria-hidden />
      <Card className="relative z-10 w-full max-w-sm p-2">
        <CardHeader className="items-center text-center">
          <RadarMark className="h-12 w-12 text-primary" />
          <CardTitle className="text-20">Sign in to {BRAND}</CardTitle>
          <CardDescription>
            {afterInstall
              ? "GitHub App installed. Sign in to open the repositories you selected."
              : "GitHub OAuth only. The dashboard is not available until you sign in. No GitHub token is stored in the browser."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {oauth ? (
            <form
              action={async () => {
                "use server";
                await signIn("github", { redirectTo: next });
              }}
            >
              <Button type="submit">Continue with GitHub</Button>
            </form>
          ) : (
            <p className="text-13 text-muted-foreground">
              Continue with GitHub needs <code className="font-mono">AUTH_SECRET</code>,{" "}
              <code className="font-mono">GITHUB_OAUTH_ID</code>, and{" "}
              <code className="font-mono">GITHUB_OAUTH_SECRET</code> in <code className="font-mono">frontend/.env</code>
              .
            </p>
          )}
          <Button asChild variant="link">
            <Link href="/">Back</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
