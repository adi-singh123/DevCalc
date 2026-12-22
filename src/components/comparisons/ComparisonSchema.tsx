import type { ComparisonPage } from "@/src/lib/comparisons/repository";

export default function ComparisonSchema({ comparison }: { comparison: ComparisonPage }) {
  const url = `https://www.devcalc.in/compare/${comparison.slug}`;
  const schema = { "@context": "https://schema.org", "@graph": [
    {
      "@type": "WebPage", "@id": `${url}#webpage`, url, name: comparison.name, description: comparison.description,
      inLanguage: "en-IN", isPartOf: { "@id": "https://www.devcalc.in/#website" }, publisher: { "@id": "https://www.devcalc.in/#organization" },
      dateModified: comparison.updatedAt,
    },
  ] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
}
