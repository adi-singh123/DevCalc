import Link from "next/link";

import { getComparisons } from "@/src/lib/comparisons/repository";

const images: Record<string, { src: string; alt: string }> = {
  "love-vs-crush": { src: "/images/comparisons/love-vs-crush-devcalc.png", alt: "Love Calculator vs Crush Calculator comparison by DevCalc" },
  "rent-vs-buy": { src: "/images/comparisons/rent-vs-buy-devcalc.jpg", alt: "Rent vs Buy Calculator comparison by DevCalc" },
  "simple-interest-vs-compound-interest": { src: "/images/comparisons/simple-vs-compound-interest-devcalc.png", alt: "Simple Interest vs Compound Interest comparison by DevCalc" },
};

/* eslint-disable @next/next/no-img-element -- comparison images can later be CMS-managed URLs. */
export default async function FeaturedComparisons() {
  let comparisons;
  try {
    comparisons = (await getComparisons()).slice(0, 3);
  } catch (error) {
    console.error("Could not load homepage comparisons", error);
    return null;
  }
  if (!comparisons.length) return null;

  return <section className="border-b border-stone-200 bg-[#f7f5f0] px-4 py-14 dark:border-slate-800 dark:bg-slate-950 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1f3a5c] dark:text-blue-300">DevCalc comparisons</p><h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#26364a] dark:text-white sm:text-4xl">Compare calculators side by side</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-slate-400 sm:text-base">Use the same assumptions, understand the difference, and choose the calculator that fits your situation.</p></div><Link href="/compare" className="rounded-xl border border-[#1f3a5c]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#1f3a5c] transition hover:border-[#1f3a5c] hover:bg-[#1f3a5c] hover:text-white dark:border-blue-300/30 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-blue-300 dark:hover:text-slate-950">View all comparisons →</Link></div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{comparisons.map((comparison) => {
        const image = images[comparison.slug];
        return <Link key={comparison.slug} href={`/compare/${comparison.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-[#faf7f0] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#1f3a5c]/50 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"><div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#1f3a5c] to-[#42678c]">{image ? <img src={image.src} alt={image.alt} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" /> : <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_20%,rgba(255,255,255,.22),transparent_25%)] p-5 text-white"><span className="text-sm font-semibold uppercase tracking-[0.16em]">DevCalc comparison</span></div>}</div><div className="flex flex-1 flex-col p-5"><h3 className="text-xl font-bold leading-snug text-[#26364a] transition group-hover:text-[#1f3a5c] dark:text-white dark:group-hover:text-blue-300">{comparison.name}</h3><p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-stone-600 dark:text-slate-400">{comparison.description}</p><p className="mt-5 border-t border-stone-200 pt-4 text-sm font-bold text-[#1f3a5c] dark:border-slate-800 dark:text-blue-300">{comparison.leftLabel} vs {comparison.rightLabel} →</p></div></Link>;
      })}</div>
    </div>
  </section>;
}
