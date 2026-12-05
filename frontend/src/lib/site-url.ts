export function siteUrl(): URL {
  const raw = (process.env.NEXTAUTH_URL || process.env.AUTH_URL || process.env.VERCEL_URL || "").trim();
  if (!raw) return new URL("http://localhost:3000");
  try {
    return new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return new URL("http://localhost:3000");
  }
}
