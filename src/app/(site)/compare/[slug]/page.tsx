import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Breadcrumbs from "@/src/components/seo/Breadcrumb";
import BreadcrumbSchema from "@/src/components/seo/BreadcrumbSchema";
import FAQSection from "@/src/components/calculator/FAQSection";
import StepsSection from "@/src/components/calculator/StepsSection";
import FAQSchema from "@/src/components/seo/FAQSchema";
import RentVsBuyCalculator from "@/src/components/comparisons/RentVsBuyCalculator";
import LoveVsCrushCalculator from "@/src/components/comparisons/LoveVsCrushCalculator";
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
  const steps = comparison.steps ?? [];
  return <main className="mx-auto max-w-7xl px-4 py-12"><ComparisonSchema comparison={{ ...comparison, steps }} />{comparison.faqs.length > 0 && <FAQSchema faqs={comparison.faqs} />}<BreadcrumbSchema items={[{ name: "Home", url: "/" }, { name: "Compare", url: "/compare" }, { name: comparison.name, url: `/compare/${comparison.slug}` }]} /><Breadcrumbs items={[{ label: "Compare", href: "/compare" }, { label: comparison.name }]} />
    <header className="mx-auto max-w-4xl text-center"><h1 className="text-3xl font-bold tracking-tight text-[#172a45] dark:text-white sm:text-5xl">{comparison.name}</h1><p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300">{comparison.description}</p></header>
    <div className="mt-10">{comparison.comparisonType === "rent-vs-buy" ? <RentVsBuyCalculator /> : comparison.comparisonType === "love-vs-crush" ? <LoveVsCrushCalculator /> : <p className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">This comparison tool is being prepared.</p>}</div>
    {steps.length > 0 && <StepsSection title={`How the ${comparison.name} works`} steps={steps.map((step) => ({ ...step, icon: "calculator" }))} />}
    <section className="mt-12"><h2 className="text-2xl font-bold text-[#172a45] dark:text-white">{comparison.leftLabel} vs {comparison.rightLabel}: key differences</h2><div className="mt-5 overflow-x-auto rounded-2xl border border-stone-200 dark:border-slate-700"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-[#172a45] text-white"><tr><th className="px-5 py-4">Criterion</th><th className="px-5 py-4">{comparison.leftLabel}</th><th className="px-5 py-4">{comparison.rightLabel}</th></tr></thead><tbody>{comparison.rows.map((row) => <tr key={row.criterion} className="border-t border-stone-200 align-top dark:border-slate-700"><th scope="row" className="px-5 py-4 font-bold text-[#172a45] dark:text-white">{row.criterion}</th><td className="px-5 py-4 text-slate-600 dark:text-slate-300">{row.left}</td><td className="px-5 py-4 text-slate-600 dark:text-slate-300">{row.right}</td></tr>)}</tbody></table></div></section>
    <section className="prose prose-slate mt-12 max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: comparison.contentHtml }} />
    <RelatedCalculators calculatorSlugs={comparison.relatedCalculatorSlugs} />
    <FAQSection faqs={comparison.faqs} />
  </main>;
}
