const URL = /https?:\/\/[^\s)>\]]+/gi;
const IMG = /!\[[^\]]*]\([^)]*\)/g;
const HTML = /<\/?[a-zA-Z][^>]{0,200}>/g;
const MENTION = /@[A-Za-z0-9_-]{1,39}/g;
const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function sanitizeText(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .replace(URL, "")
    .replace(IMG, "")
    .replace(HTML, "")
    .replace(MENTION, "")
    .replace(CTRL, "")
    .trim()
    .slice(0, 800);
}
