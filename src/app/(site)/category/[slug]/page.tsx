import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getCalculatorsByCategory } from "@/src/lib/calculators/repository";
import { categories } from "@/src/data/categories/Category";
import { CATEGORY_GUIDES } from "@/src/data/categories/categoryGuides";
import Breadcrumb from "@/src/components/seo/Breadcrumb";
import BreadcrumbSchema from "@/src/components/seo/BreadcrumbSchema";
import FAQSchema from "@/src/components/seo/FAQSchema";
import CategorySchema from "@/src/components/seo/CategorySchema";
import type { CalculatorDirectoryItem } from "@/src/types/calculator";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = false;
export const dynamicParams = true;

export async function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) return { title: "Category Not Found" };

  const name = `${category.name} Calculators`;
  const description = `Browse free ${category.name.toLowerCase()} calculators on DevCalc. Find the right tool by topic, read the formula, and get an instant result.`;
  return {
    title: `${name} – Free Online Tools | DevCalc`,
    description,
    keywords: [`${category.name.toLowerCase()} calculators`, `free ${category.name.toLowerCase()} tools`, "online calculators", "DevCalc"],
    alternates: { canonical: `https://www.devcalc.in/category/${slug}` },
    openGraph: { title: `${name} | DevCalc`, description, url: `https://www.devcalc.in/category/${slug}`, siteName: "DevCalc", locale: "en_IN", type: "website" },
    twitter: { card: "summary_large_image", title: `${name} | DevCalc`, description },
  };
}

function topicId(title: string) {
  return `topic-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
}

function CalculatorLink({ calculator }: { calculator: CalculatorDirectoryItem }) {
  return (
    <Link href={`/${calculator.slug}`} prefetch scroll className="group flex items-start justify-between gap-4 py-4 transition hover:bg-slate-50/80 dark:hover:bg-slate-900/60">
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">{calculator.name}</span>
        <span className="mt-1 block text-sm leading-5 text-slate-600 dark:text-slate-400">{calculator.description}</span>
      </span>
      <ArrowRight aria-hidden size={17} className="mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700 dark:group-hover:text-blue-300" />
    </Link>
  );
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  const calculators = await getCalculatorsByCategory(category.name);
  const guide = CATEGORY_GUIDES[slug];
  const topicSections = (guide?.subgroups ?? [])
    .map((group) => ({
      ...group,
      calculators: group.recommendedSlugs
        .map((calcSlug) => calculators.find((calculator) => calculator.slug === calcSlug))
        .filter((calculator): calculator is CalculatorDirectoryItem => Boolean(calculator)),
    }))
    .filter((group) => group.calculators.length > 0);
  const groupedSlugs = new Set(topicSections.flatMap((group) => group.calculators.map((calculator) => calculator.slug)));
  const popular = calculators.filter((calculator) => calculator.isPopular).slice(0, 6);
  const featuredCalculators = popular.length ? popular : calculators.slice(0, 6);
  const remainingCalculators = calculators.filter((calculator) => !groupedSlugs.has(calculator.slug));
  const faqs = guide?.faqs ?? [];

  const breadcrumbSchema = [
    { name: "Home", url: "/" },
    { name: "Calculators", url: "/calculators" },
    { name: `${category.name} Calculators`, url: `/category/${slug}` },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <BreadcrumbSchema items={breadcrumbSchema} />
      <CategorySchema categoryName={category.name} categorySlug={slug} calculators={calculators} />
      {faqs.length > 0 && <FAQSchema faqs={faqs} />}
      <Breadcrumb items={[{ label: "Calculators", href: "/calculators" }, { label: `${category.name} Calculators` }]} />

      <header className="border-b border-slate-200 pb-8 pt-6 dark:border-slate-800 sm:pb-10">
        <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">Calculator directory</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl"><h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">{category.name} Calculators</h1><p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{guide?.overview ?? `Browse practical ${category.name.toLowerCase()} calculators with clear inputs, transparent formulas, and useful results.`}</p></div>
          <p className="shrink-0 text-sm font-medium text-slate-500 dark:text-slate-400">{calculators.length} tools</p>
        </div>
      </header>

      {topicSections.length > 0 && <nav aria-label={`${category.name} calculator topics`} className="border-b border-slate-200 py-5 dark:border-slate-800"><p className="text-sm font-semibold text-slate-900 dark:text-white">Browse by topic</p><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">{topicSections.map((topic) => <a key={topic.title} href={`#${topicId(topic.title)}`} className="text-sm font-medium text-blue-700 underline-offset-4 hover:underline dark:text-blue-300">{topic.title}</a>)}<a href="#all-calculators" className="text-sm font-medium text-blue-700 underline-offset-4 hover:underline dark:text-blue-300">All tools</a></div></nav>}

      {featuredCalculators.length > 0 && <section className="pt-10 sm:pt-12"><div><h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Start with a popular tool</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Common calculations, chosen from this category.</p></div><div className="mt-6 grid border-t border-slate-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800">{featuredCalculators.map((calculator) => <div key={calculator.slug} className="border-b border-slate-200 sm:px-5 sm:odd:border-r lg:first:pl-0 lg:nth-[3n+1]:pl-0 lg:nth-[3n+3]:border-r-0 dark:border-slate-800"><CalculatorLink calculator={calculator} /></div>)}</div></section>}

      {topicSections.map((topic) => <section key={topic.title} id={topicId(topic.title)} className="scroll-mt-24 border-t border-slate-200 pt-10 dark:border-slate-800 sm:pt-12"><div className="max-w-3xl"><h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">{topic.title}</h2><p className="mt-2 leading-7 text-slate-600 dark:text-slate-300">{topic.description}</p></div><div className="mt-5 grid border-t border-slate-200 sm:grid-cols-2 dark:border-slate-800">{topic.calculators.map((calculator) => <div key={calculator.slug} className="border-b border-slate-200 sm:px-5 sm:odd:border-r sm:odd:pl-0 dark:border-slate-800"><CalculatorLink calculator={calculator} /></div>)}</div></section>)}

      <section id="all-calculators" className="scroll-mt-24 border-t border-slate-200 pt-10 dark:border-slate-800 sm:pt-12"><div className="max-w-3xl"><h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">All {category.name} calculators</h2><p className="mt-2 leading-7 text-slate-600 dark:text-slate-300">Choose a tool below to open its interactive calculator, formula explanation, worked example, and frequently asked questions.</p></div><div className="mt-5 grid border-t border-slate-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800">{(remainingCalculators.length ? remainingCalculators : calculators).map((calculator) => <div key={calculator.slug} className="border-b border-slate-200 sm:px-5 sm:odd:border-r sm:odd:pl-0 lg:nth-[3n+1]:pl-0 lg:nth-[3n+3]:border-r-0 dark:border-slate-800"><CalculatorLink calculator={calculator} /></div>)}</div></section>

      {faqs.length > 0 && <section className="mt-12 border-t border-slate-200 pt-10 dark:border-slate-800"><h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Frequently asked questions</h2><div className="mt-5 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">{faqs.map((faq) => <details key={faq.question} className="group py-5"><summary className="cursor-pointer list-none pr-8 text-base font-semibold text-slate-900 marker:hidden dark:text-white">{faq.question}<span aria-hidden className="float-right text-slate-400 transition group-open:rotate-45">+</span></summary><p className="max-w-3xl pt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{faq.answer}</p></details>)}</div></section>}
    </main>
  );
}
