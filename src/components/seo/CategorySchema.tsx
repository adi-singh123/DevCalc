import type { CalculatorDirectoryItem } from "@/src/types/calculator";
import { siteConfig } from "@/src/config/site";

type Props = {
  categoryName: string;
  categorySlug: string;
  calculators: CalculatorDirectoryItem[];
};

export default function CategorySchema({ categoryName, categorySlug, calculators }: Props) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${categoryName} Calculators`,
    description: `Browse ${calculators.length} free ${categoryName.toLowerCase()} calculators on DevCalc.`,
    url: `${siteConfig.url}/category/${categorySlug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: calculators.length,
      itemListElement: calculators.map((calculator, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteConfig.url}/${calculator.slug}`,
        name: calculator.name,
      })),
    },
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
}
