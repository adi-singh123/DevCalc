import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Breadcrumbs from "@/src/components/seo/Breadcrumb";
import BreadcrumbSchema from "@/src/components/seo/BreadcrumbSchema";
import FAQSection from "@/src/components/calculator/FAQSection";
import FAQSchema from "@/src/components/seo/FAQSchema";
import RentVsBuyCalculator from "@/src/components/comparisons/RentVsBuyCalculator";
import LoveVsCrushCalculator from "@/src/components/comparisons/LoveVsCrushCalculator";
import SimpleVsCompoundInterestCalculator from "@/src/components/comparisons/SimpleVsCompoundInterestCalculator";
import ComparisonSchema from "@/src/components/comparisons/ComparisonSchema";
import RelatedCalculators from "@/src/components/comparisons/RelatedCalculators";
import { getComparisonBySlug, getPublishedComparisonSlugsFresh } from "@/src/lib/comparisons/repository";
import { generateCalculatorMetadata } from "@/src/lib/seo/generateMetadata";

export const revalidate = false;
export const dynamicParams = true;

export async function generateStaticParams() { return (await getPublishedComparisonSlugsFresh()).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const comparison = await getComparisonBySlug((await params).slug);
  return comparison ? generateCalculatorMetadata({ slug: `compare/${comparison.slug}`, ...comparison.seo }) : {};
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const comparison = await getComparisonBySlug((await params).slug);
  if (!comparison) notFound();
  return <main className="mx-auto max-w-7xl px-4 py-12"><ComparisonSchema comparison={comparison} />{comparison.faqs.length > 0 && <FAQSchema faqs={comparison.faqs} />}<BreadcrumbSchema items={[{ name: "Home", url: "/" }, { name: "Compare", url: "/compare" }, { name: comparison.name, url: `/compare/${comparison.slug}` }]} /><Breadcrumbs items={[{ label: "Compare", href: "/compare" }, { label: comparison.name }]} />
    <header className="mx-auto max-w-4xl text-center"><h1 className="text-3xl font-bold tracking-tight text-[#172a45] dark:text-white sm:text-5xl">{comparison.name}</h1><p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300">{comparison.description}</p></header>
    <div className="mt-10">{comparison.comparisonType === "rent-vs-buy" ? <RentVsBuyCalculator /> : comparison.comparisonType === "love-vs-crush" ? <LoveVsCrushCalculator /> : comparison.comparisonType === "simple-vs-compound-interest" ? <SimpleVsCompoundInterestCalculator /> : <p className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">This comparison tool is being prepared.</p>}</div>
    <section className="prose prose-slate mt-12 max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: comparison.contentHtml }} />
    <RelatedCalculators calculatorSlugs={comparison.relatedCalculatorSlugs} />
    <FAQSection faqs={comparison.faqs} />
  </main>;
}
