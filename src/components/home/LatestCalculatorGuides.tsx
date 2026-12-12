import Link from "next/link";

import BlogGuideCarousel from "@/src/components/home/BlogGuideCarousel";
import { getPublishedBlogSummaries } from "@/src/lib/blogs/repository";

export default async function LatestCalculatorGuides() {
  let articles;

  try {
    articles = (await getPublishedBlogSummaries()).slice(0, 9);
  } catch (error) {
    console.error("Could not load homepage articles", error);
    return null;
  }

  if (!articles.length) return null;

  return (
    <section className="border-t border-stone-200 bg-[#f7f5f0] px-4 py-14 dark:border-slate-800 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1f3a5c] dark:text-blue-300">DevCalc Journal</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#26364a] dark:text-white sm:text-4xl">Latest calculator guides</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-slate-400 sm:text-base">Clear formulas, examples, comparisons and practical explanations for everyday calculations.</p>
          </div>
          <Link href="/blog" className="rounded-xl border border-[#1f3a5c]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#1f3a5c] transition hover:border-[#1f3a5c] hover:bg-[#1f3a5c] hover:text-white dark:border-blue-300/30 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-blue-300 dark:hover:text-slate-950">View all guides →</Link>
        </div>
        <BlogGuideCarousel articles={articles} />
      </div>
    </section>
  );
}
