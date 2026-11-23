import "next-auth/jwt";

declare module "next-auth/jwt" {
  interface JWT {
    githubId?: number;
    login?: string;
    accessToken?: string;
  }
}
