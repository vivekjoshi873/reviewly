import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_OAUTH_ID ?? "",
      clientSecret: process.env.GITHUB_OAUTH_SECRET ?? "",
    }),
  ],
  trustHost: true,
  callbacks: {
    jwt({ token, account, profile }) {
      if (profile && "id" in profile) {
        token.githubId = Number(profile.id);
        token.login = String(profile.login ?? "");
      }
      if (account?.access_token) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    session({ session, token }) {
      session.user = {
        ...session.user,
        githubId: Number(token.githubId ?? 0),
        login: String(token.login ?? session.user?.name ?? ""),
      };
      return session;
    },
  },
});
