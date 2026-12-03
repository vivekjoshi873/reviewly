import Script from "next/script";

const DATA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "ReviewRadar",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  description:
    "GitHub App that reviews pull request diffs, redacts secrets, and posts at most ten comments that quote an added line.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export function JsonLd() {
  return (
    <Script id="software-ld" type="application/ld+json">
      {JSON.stringify(DATA)}
    </Script>
  );
}
