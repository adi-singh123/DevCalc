"use client";
/* eslint-disable @next/next/no-img-element -- comparison images may be CMS-managed or static public assets. */

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";

type Comparison = { slug: string; name: string; description: string; leftLabel: string; rightLabel: string };

const comparisonImages: Record<string, { src: string; alt: string }> = {
  "love-vs-crush": {
    src: "/images/comparisons/love-vs-crush-devcalc.png",
    alt: "Love Calculator vs Crush Calculator comparison by DevCalc",
  },
  "rent-vs-buy": {
    src: "/images/comparisons/rent-vs-buy-devcalc.jpg",
    alt: "Rent vs Buy Calculator comparison by DevCalc",
  },
  "simple-interest-vs-compound-interest": {
    src: "/images/comparisons/simple-vs-compound-interest-devcalc.png",
    alt: "Simple Interest vs Compound Interest comparison by DevCalc",
  },
};

export default function ComparisonDirectoryClient({ comparisons }: { comparisons: Comparison[] }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const visible = comparisons.filter((comparison) => `${comparison.name} ${comparison.description} ${comparison.leftLabel} ${comparison.rightLabel}`.toLowerCase().includes(normalized));
  return <><label className="relative mt-8 block max-w-xl"><span className="sr-only">Search comparisons</span><Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search comparison calculators" className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 text-slate-900 outline-none transition focus:border-[#1f3a5c] focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white" /></label>
    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visible.map((comparison) => {
      const image = comparisonImages[comparison.slug];
      return <Link key={comparison.slug} href={`/compare/${comparison.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-[#faf7f0] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#1f3a5c]/50 hover:shadow-md dark:border-slate-700 dark:bg-slate-900">
        <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#1f3a5c] to-[#42678c]">
          {image ? <img src={image.src} alt={image.alt} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" /> : <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_20%,rgba(255,255,255,.22),transparent_25%)] p-5 text-white"><span className="text-sm font-semibold uppercase tracking-[0.16em]">DevCalc comparison</span></div>}
        </div>
        <div className="flex flex-1 flex-col p-5"><h2 className="text-xl font-bold leading-snug text-[#172a45] transition-colors group-hover:text-[#1f3a5c] dark:text-white dark:group-hover:text-blue-400">{comparison.name}</h2><p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-stone-600 dark:text-slate-400">{comparison.description}</p><p className="mt-5 border-t border-stone-200 pt-4 text-sm font-bold text-[#1f3a5c] transition-colors group-hover:text-[#102a4d] dark:border-slate-800 dark:text-blue-300 dark:group-hover:text-blue-200">{comparison.leftLabel} vs {comparison.rightLabel} →</p></div>
      </Link>;
    })}</div>
    {!visible.length && <p className="mt-8 rounded-xl border border-stone-200 bg-[#f4f5f7] p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">No published comparison matches “{query}”.</p>}</>;
}
