import type { Metadata } from "next";
import Breadcrumbs from "@/src/components/seo/Breadcrumb";
import BreadcrumbSchema from "@/src/components/seo/BreadcrumbSchema";
import { getComparisons } from "@/src/lib/comparisons/repository";
import { siteConfig } from "@/src/config/site";
import { getPublishedSitePage } from "@/src/lib/site-pages/repository";
import ComparisonDirectoryClient from "@/src/components/comparisons/ComparisonDirectoryClient";
import FAQSection from "@/src/components/calculator/FAQSection";
import FAQSchema from "@/src/components/seo/FAQSchema";

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedSitePage("compare");
  return { title: page?.seoTitle ?? "Compare Calculators and Life Decisions | DevCalc", description: page?.seoDescription ?? "Compare practical calculator choices side by side with clear assumptions, useful results and related DevCalc tools.", keywords: page?.keywords ?? [], alternates: { canonical: `${siteConfig.url}/compare` } };
}

export default async function CompareHubPage() {
  const [comparisons, page] = await Promise.all([getComparisons(), getPublishedSitePage("compare")]);
  const title = page?.name ?? "Compare Calculators and Life Decisions";
  const description = page?.seoDescription ?? "Compare practical calculator choices side by side with clear assumptions, useful results and related DevCalc tools.";
  const faqs = page?.faqs ?? [];
  return <main className="mx-auto max-w-7xl px-4 py-12"><BreadcrumbSchema items={[{ name: "Home", url: "/" }, { name: "Compare", url: "/compare" }]} /><Breadcrumbs items={[{ label: "Compare" }]} />
    <section><h1 className="max-w-3xl text-3xl font-bold tracking-tight text-[#172a45] dark:text-white sm:text-5xl">{title}</h1><p className="mt-5 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300">{description}</p><ComparisonDirectoryClient comparisons={comparisons} /></section>
    {faqs.length > 0 && <><FAQSchema faqs={faqs} /><FAQSection faqs={faqs} /></>}
  </main>;
}
