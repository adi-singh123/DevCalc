"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import CalculatorCard from "@/src/components/calculator/CalculatorCard";
import type { CalculatorDirectoryItem } from "@/src/types/calculator";

const PAGE_SIZE = 18;

type Props = {
  calculators: CalculatorDirectoryItem[];
  popularCalculators: CalculatorDirectoryItem[];
};

function readDirectoryState() {
  const parameters = new URLSearchParams(window.location.search);
  return {
    query: parameters.get("q")?.trim() ?? "",
    page: Math.max(Number.parseInt(parameters.get("page") ?? "1", 10) || 1, 1),
  };
}

export default function CalculatorDirectoryClient({ calculators, popularCalculators }: Props) {
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const syncFromAddress = () => {
      const next = readDirectoryState();
      setQuery(next.query);
      setSearchInput(next.query);
      setPage(next.page);
    };
    syncFromAddress();
    window.addEventListener("popstate", syncFromAddress);
    return () => window.removeEventListener("popstate", syncFromAddress);
  }, []);

  const filteredCalculators = useMemo(() => {
    const keyword = query.toLowerCase();
    if (!keyword) return calculators;
    return calculators.filter((calculator) => `${calculator.name} ${calculator.description} ${calculator.category}`.toLowerCase().includes(keyword));
  }, [calculators, query]);
  const totalPages = Math.max(1, Math.ceil(filteredCalculators.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleCalculators = filteredCalculators.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function updateAddress(nextQuery: string, nextPage: number) {
    const parameters = new URLSearchParams();
    if (nextQuery) parameters.set("q", nextQuery);
    if (nextPage > 1) parameters.set("page", String(nextPage));
    const suffix = parameters.size ? `?${parameters.toString()}` : "";
    window.history.pushState({}, "", `/calculators${suffix}`);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchInput.trim();
    setQuery(nextQuery);
    setPage(1);
    updateAddress(nextQuery, 1);
  }

  function selectPage(nextPage: number) {
    const boundedPage = Math.min(Math.max(nextPage, 1), totalPages);
    setPage(boundedPage);
    updateAddress(query, boundedPage);
    document.getElementById("calculator-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return <>
    <section className="text-center">
      <h1 className="text-4xl font-bold md:text-5xl">All Calculators</h1>
      <p className="mx-auto mt-4 max-w-3xl text-slate-600 dark:text-slate-300">Explore free online calculators with instant results, documented formulas, FAQs, examples, and step-by-step explanations.</p>
      <p className="mt-4 text-sm text-slate-500">{calculators.length} calculators available</p>

      <form onSubmit={submitSearch} className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <label htmlFor="calculator-search" className="sr-only">Search calculators</label>
        <input id="calculator-search" type="search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search calculators..." className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#1f3a5c] dark:border-slate-600 dark:bg-slate-800 dark:text-white" />
        <button type="submit" className="rounded-xl bg-[#1f3a5c] px-6 py-3 font-semibold text-white hover:bg-[#162a43]">Search</button>
      </form>
    </section>

    {!query && safePage === 1 && popularCalculators.length > 0 && <section className="mt-16">
      <h2 className="mb-2 text-2xl font-bold">Popular Calculators</h2>
      <p className="mb-6 text-slate-600 dark:text-slate-300">Most frequently used calculators by our users.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{popularCalculators.map((calculator) => <CalculatorCard key={calculator.slug} calculator={calculator} />)}</div>
    </section>}

    <section id="calculator-results" className="mt-16 scroll-mt-24">
      <h2 className="mb-2 text-2xl font-bold">{query ? "Search Results" : "Browse Calculators"}</h2>
      <p className="mb-6 text-slate-600 dark:text-slate-300">{query ? `Results for “${query}”.` : `Page ${safePage} of ${totalPages}`}</p>
      {visibleCalculators.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visibleCalculators.map((calculator) => <CalculatorCard key={calculator.slug} calculator={calculator} />)}</div> : <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900"><p className="font-semibold">No calculators matched your search.</p><button type="button" onClick={() => { setQuery(""); setSearchInput(""); setPage(1); updateAddress("", 1); }} className="mt-3 text-blue-700 underline dark:text-blue-400">View all calculators</button></div>}
      {totalPages > 1 && <nav aria-label="Calculator pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
        {safePage > 1 && <button type="button" onClick={() => selectPage(safePage - 1)} className="rounded-lg border px-4 py-2 font-semibold hover:bg-stone-100 dark:border-slate-700 dark:hover:bg-slate-800">Previous</button>}
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => <button key={pageNumber} type="button" onClick={() => selectPage(pageNumber)} aria-current={pageNumber === safePage ? "page" : undefined} className={pageNumber === safePage ? "rounded-lg bg-[#1f3a5c] px-4 py-2 font-semibold text-white" : "rounded-lg border px-4 py-2 font-semibold hover:bg-stone-100 dark:border-slate-700 dark:hover:bg-slate-800"}>{pageNumber}</button>)}
        {safePage < totalPages && <button type="button" onClick={() => selectPage(safePage + 1)} className="rounded-lg border px-4 py-2 font-semibold hover:bg-stone-100 dark:border-slate-700 dark:hover:bg-slate-800">Next</button>}
      </nav>}
    </section>
  </>;
}
