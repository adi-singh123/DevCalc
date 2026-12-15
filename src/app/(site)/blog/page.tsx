import type { Metadata } from "next";
import Link from "next/link";

import BlogDirectoryClient from "@/src/components/blog/BlogDirectoryClient";
import Breadcrumb from "@/src/components/seo/Breadcrumb";
import BreadcrumbSchema from "@/src/components/seo/BreadcrumbSchema";
import { getPublishedBlogSummaries } from "@/src/lib/blogs/repository";
import { getPublishedSitePage } from "@/src/lib/site-pages/repository";
import { formatBlogDate } from "@/src/utils/formatBlogDate";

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
  const blogs = await getPublishedBlogSummaries();
  const availableCategories = Array.from(new Set(blogs.map((blog) => blog.category))).sort();
  const categories = ["All", ...preferredCategories.filter((category) => availableCategories.includes(category)), ...availableCategories.filter((category) => !preferredCategories.includes(category))];
  const featuredBlog = blogs[0];

  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
    <BreadcrumbSchema items={[{ name: "Home", url: "/" }, { name: "Blog", url: "/blog" }]} />
    <Breadcrumb items={[{ label: "Blog" }]} />
    <section className="mb-10 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1f3a5c] to-[#2b4a6f] px-5 py-10 text-white sm:mb-12 sm:rounded-3xl sm:px-8 sm:py-16"><div className="max-w-4xl"><span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">DevCalc Journal</span><h1 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-4xl md:text-6xl">The DevCalc Blog</h1><p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:mt-6 sm:text-lg sm:leading-8">Learn formulas, finance, health metrics, education concepts, vehicle calculations and current public updates through clear guides, examples and practical explanations.</p><div className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">{preferredCategories.map((tag) => <span key={tag} className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm">{tag}</span>)}</div></div></section>
    {featuredBlog && <section className="mb-14"><h2 className="mb-6 font-serif text-2xl font-semibold text-[#26364a] dark:text-white">Featured Article</h2><Link href={`/blog/${featuredBlog.slug}`} className="group relative block overflow-hidden rounded-xl border border-stone-200 bg-[#faf7f0] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#1f3a5c]/50 hover:shadow-md sm:rounded-2xl sm:p-8 dark:border-slate-700 dark:bg-slate-900"><span aria-hidden className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-[#1f3a5c] transition-transform duration-300 group-hover:scale-x-100" /><span className="inline-flex rounded-full border border-stone-200 bg-white px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-[#1f3a5c] dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400">{featuredBlog.category}</span><h2 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-[#26364a] group-hover:text-[#1f3a5c] sm:text-3xl dark:text-white">{featuredBlog.title}</h2><p className="mt-4 max-w-3xl leading-7 text-stone-600 dark:text-slate-400">{featuredBlog.description}</p><div className="mt-6 flex flex-wrap gap-4 text-sm text-stone-500 dark:text-slate-400"><time dateTime={featuredBlog.publishedDate}>Published {formatBlogDate(featuredBlog.publishedDate)}</time><span>By {featuredBlog.author}</span><span>{featuredBlog.readingTime}</span></div></Link></section>}
    <BlogDirectoryClient blogs={blogs} categories={categories} />
    <section className="mt-12 rounded-2xl border border-stone-200 bg-[#f1ece3] p-5 text-center sm:mt-16 sm:rounded-3xl sm:p-8 dark:border-slate-700 dark:bg-slate-900"><h2 className="font-serif text-2xl font-semibold text-[#26364a] sm:text-3xl dark:text-white">Need a Calculator?</h2><p className="mt-3 text-stone-600 dark:text-slate-400">Explore hundreds of free online calculators for finance, health, education, taxes, investments, vehicle expenses and more.</p><Link href="/calculators" className="mt-6 inline-block w-full rounded-xl bg-[#1f3a5c] px-6 py-3 font-semibold text-white transition hover:bg-[#162a43] sm:w-auto sm:rounded-full">Browse Calculators</Link></section>
  </main>;
}
