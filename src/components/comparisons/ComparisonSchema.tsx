import type { ComparisonPage } from "@/src/lib/comparisons/repository";

export default function ComparisonSchema({ comparison }: { comparison: ComparisonPage }) {
  const url = `https://www.devcalc.in/compare/${comparison.slug}`;
  const steps = comparison.steps ?? [];
  const schema = { "@context": "https://schema.org", "@graph": [
    {
      "@type": "WebPage", "@id": `${url}#webpage`, url, name: comparison.name, description: comparison.description,
      inLanguage: "en-IN", isPartOf: { "@id": "https://www.devcalc.in/#website" }, publisher: { "@id": "https://www.devcalc.in/#organization" },
      mainEntity: { "@id": `${url}#comparison-table` }, dateModified: comparison.updatedAt,
    },
    { "@type": "ItemList", "@id": `${url}#comparison-table`, name: `${comparison.leftLabel} and ${comparison.rightLabel} comparison criteria`, itemListElement: comparison.rows.map((row, index) => ({ "@type": "ListItem", position: index + 1, name: row.criterion, description: `${comparison.leftLabel}: ${row.left}. ${comparison.rightLabel}: ${row.right}.` })) },
    ...(steps.length ? [{ "@type": "HowTo", "@id": `${url}#how-to`, name: `How to use ${comparison.name}`, description: comparison.description, step: steps.map((step) => ({ "@type": "HowToStep", position: step.step, name: step.title, text: step.description })) }] : []),
  ] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
}
