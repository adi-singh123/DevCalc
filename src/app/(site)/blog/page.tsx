import type { Metadata } from "next";
import Link from "next/link";

import BlogDirectoryClient from "@/src/components/blog/BlogDirectoryClient";
import Breadcrumb from "@/src/components/seo/Breadcrumb";
import BreadcrumbSchema from "@/src/components/seo/BreadcrumbSchema";
import { getPublishedBlogSummaries } from "@/src/lib/blogs/repository";
import { getPublishedSitePage } from "@/src/lib/site-pages/repository";

// Blog data is rendered to HTML once and stays cached. Publishing, editing or
// deleting a blog in CMS calls /api/cms-revalidate for this listing and only
// the affected article.
export const revalidate = false;

const preferredCategories = ["Finance", "Health", "Education", "Vehicle", "Utility"];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedSitePage("blog");
  const title = page?.seoTitle ?? "DevCalc Blog: Calculators, Finance, Health and Government Guides";
  const description = page?.seoDescription ?? "Read practical DevCalc guides about calculators, finance, health, education, vehicles, utility tools and verified Indian government updates.";
  return { title, description, keywords: page?.keywords, alternates: { canonical: "https://www.devcalc.in/blog" }, openGraph: { title, description, url: "https://www.devcalc.in/blog", type: "website", siteName: "DevCalc" } };
}

export default async function BlogPage() {
  const [blogs, page] = await Promise.all([getPublishedBlogSummaries(), getPublishedSitePage("blog")]);
  const availableCategories = Array.from(new Set(blogs.map((blog) => blog.category))).sort();
  const categories = ["All", ...preferredCategories.filter((category) => availableCategories.includes(category)), ...availableCategories.filter((category) => !preferredCategories.includes(category))];
  const heading = page?.name ?? "The DevCalc Blog";
  const introduction = page?.seoDescription ?? "Learn formulas, finance, health metrics, education concepts, vehicle calculations and current public updates through clear guides, examples and practical explanations.";

  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
    <BreadcrumbSchema items={[{ name: "Home", url: "/" }, { name: "Blog", url: "/blog" }]} />
    <Breadcrumb items={[{ label: "Blog" }]} />
    <header className="mb-10 sm:mb-12"><h1 className="font-serif text-3xl font-semibold leading-tight text-[#26364a] sm:text-4xl md:text-5xl dark:text-white">{heading}</h1><p className="mt-4 max-w-3xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8 dark:text-slate-300">{introduction}</p></header>
    <BlogDirectoryClient blogs={blogs} categories={categories} />
    <section className="mt-12 rounded-2xl border border-stone-200 bg-[#f1ece3] p-5 text-center sm:mt-16 sm:rounded-3xl sm:p-8 dark:border-slate-700 dark:bg-slate-900"><h2 className="font-serif text-2xl font-semibold text-[#26364a] sm:text-3xl dark:text-white">Need a Calculator?</h2><p className="mt-3 text-stone-600 dark:text-slate-400">Explore hundreds of free online calculators for finance, health, education, taxes, investments, vehicle expenses and more.</p><Link href="/calculators" className="mt-6 inline-block w-full rounded-xl bg-[#1f3a5c] px-6 py-3 font-semibold text-white transition hover:bg-[#162a43] sm:w-auto sm:rounded-full">Browse Calculators</Link></section>
  </main>;
}
