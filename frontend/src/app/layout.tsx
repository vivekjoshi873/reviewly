import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { siteUrl } from "@/lib/site-url";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-display" });

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: "ReviewRadar", template: "%s · ReviewRadar" },
  description:
    "A GitHub App that reviews pull request diffs, redacts secrets, and posts at most ten comments that quote an added line.",
  openGraph: {
    title: "ReviewRadar",
    description: "Reviews that stay quiet until a real added line is wrong.",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "ReviewRadar" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme")||"dark";var el=document.documentElement;el.setAttribute("data-theme",t);el.style.colorScheme=t;}catch(e){}})();document.addEventListener("click",function(e){var n=e.target&&e.target.closest&&e.target.closest("[data-theme-toggle]");if(!n)return;var el=document.documentElement;var next=el.getAttribute("data-theme")==="light"?"dark":"light";el.setAttribute("data-theme",next);el.style.colorScheme=next;try{localStorage.setItem("theme",next);}catch(err){}window.dispatchEvent(new Event("rr-theme"));});`,
          }}
        />
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
