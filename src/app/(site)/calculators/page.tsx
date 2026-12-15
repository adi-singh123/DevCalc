import type { Metadata } from "next";

import CalculatorDirectoryClient from "@/src/components/calculator/CalculatorDirectoryClient";
import StaticPageSeo from "@/src/components/seo/StaticPageSeo";
import { getCalculatorDirectory, getPopularCalculators } from "@/src/lib/calculators/repository";
import { getPublishedSitePage } from "@/src/lib/site-pages/repository";

// This directory is static HTML at the CDN. CMS saves explicitly revalidate
// this path, so a content edit updates the directory without server-rendering
// every visitor request.
export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const cmsPage = await getPublishedSitePage("calculators");
  const title = cmsPage?.seoTitle ?? "All Free Online Calculators | DevCalc";
  const description = cmsPage?.seoDescription ?? "Browse free online calculators for finance, health, education, utility, math, and everyday calculations. Fast, accurate, mobile-friendly, and easy to use.";
  return {
    title,
    authors: [{ name: "Aditya Singh" }],
    publisher: "DevCalc",
    alternates: { canonical: "https://www.devcalc.in/calculators" },
    description,
    keywords: cmsPage?.keywords,
  };
}

export default async function CalculatorsPage() {
  const [calculators, popularCalculators] = await Promise.all([
    getCalculatorDirectory(),
    getPopularCalculators(6),
  ]);

  return <main className="mx-auto max-w-7xl px-4 py-12">
    <StaticPageSeo name="All Calculators" path="/calculators" type="CollectionPage" description="Browse DevCalc calculators by topic, including finance, health, education, vehicle, construction, math, and everyday tools." />
    <CalculatorDirectoryClient calculators={calculators} popularCalculators={popularCalculators} />
  </main>;
}
