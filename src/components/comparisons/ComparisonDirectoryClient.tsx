"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";

type Comparison = { slug: string; name: string; description: string; leftLabel: string; rightLabel: string };

export default function ComparisonDirectoryClient({ comparisons }: { comparisons: Comparison[] }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const visible = comparisons.filter((comparison) => `${comparison.name} ${comparison.description} ${comparison.leftLabel} ${comparison.rightLabel}`.toLowerCase().includes(normalized));
  return <><label className="relative mt-8 block max-w-xl"><span className="sr-only">Search comparisons</span><Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search comparison calculators" className="w-full rounded-xl border border-stone-300 bg-white py-3 pl-11 pr-4 text-slate-900 outline-none transition focus:border-[#1f3a5c] focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white" /></label>
    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visible.map((comparison) => <Link key={comparison.slug} href={`/compare/${comparison.slug}`} className="group rounded-2xl border border-stone-200 bg-[#f4f5f7] p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1f3a5c]/50 hover:bg-[#e9eef5] hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-400/60 dark:hover:bg-slate-800"><h2 className="text-xl font-bold text-[#172a45] transition-colors group-hover:text-[#102a4d] dark:text-white dark:group-hover:text-white">{comparison.name}</h2><p className="mt-3 text-sm leading-6 text-slate-600 transition-colors group-hover:text-slate-700 dark:text-slate-300 dark:group-hover:text-slate-100">{comparison.description}</p><p className="mt-5 text-sm font-bold text-[#1f3a5c] transition-colors group-hover:text-[#102a4d] dark:text-blue-300 dark:group-hover:text-blue-200">{comparison.leftLabel} vs {comparison.rightLabel} →</p></Link>)}</div>
    {!visible.length && <p className="mt-8 rounded-xl border border-stone-200 bg-[#f4f5f7] p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">No published comparison matches “{query}”.</p>}</>;
}
