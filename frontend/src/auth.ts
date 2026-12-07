import NextAuth, { type NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";

async function installationsForToken(token: string): Promise<number[]> {
  const res = await fetch("https://api.github.com/user/installations", {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { installations?: { id: number }[] };
  return (data.installations ?? []).map((i) => Number(i.id)).filter(Boolean);
}

export const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  providers: [
    GitHub({
      clientId: process.env.GITHUB_OAUTH_ID ?? "",
      clientSecret: process.env.GITHUB_OAUTH_SECRET ?? "",
      authorization: { params: { scope: "read:user user:email" } },
    }),
  ],
  trustHost: true,
  session: { strategy: "jwt" as const },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      },
    },
  },
  callbacks: {
    async jwt({ token, profile, account }) {
      if (profile && "id" in profile) {
        token.githubId = Number(profile.id);
        token.login = String((profile as { login?: string }).login ?? "");
      }
      if (account?.access_token) {
        token.installations = await installationsForToken(account.access_token);
        // Do not persist the GitHub access token on the JWT.
      }
      return token;
    },
    session({ session, token }) {
      session.user = {
        ...session.user,
        githubId: Number(token.githubId ?? 0),
        login: String(token.login ?? session.user?.name ?? ""),
        installations: Array.isArray(token.installations) ? (token.installations as number[]) : [],
      };
      return session;
    },
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth(authConfig);
