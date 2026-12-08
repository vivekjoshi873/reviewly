import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { BRAND } from "@/lib/brand";
import { siteUrl } from "@/lib/site-url";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: BRAND, template: `%s · ${BRAND}` },
  description:
    "A GitHub App that reviews pull request diffs, redacts secrets, and posts at most ten comments that quote an added line.",
  openGraph: {
    title: BRAND,
    description: "Reviews that stay quiet until a real added line is wrong.",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: BRAND },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
