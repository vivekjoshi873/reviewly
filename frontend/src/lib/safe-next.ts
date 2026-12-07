export function safeNext(value: string | undefined, fallback = "/overview") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  if (value.startsWith("/login") || value.startsWith("/api")) return fallback;
  return value;
}
