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
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DATA) }} />;
}
