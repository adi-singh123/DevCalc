"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import BlogCard from "@/src/components/blog/BlogCard";
import type { BlogSummary } from "@/src/types/blog";

type Props = { blogs: BlogSummary[]; categories: string[] };

function readBlogState(categories: string[]) {
  const parameters = new URLSearchParams(window.location.search);
  const category = parameters.get("category")?.trim() ?? "All";
  return {
    category: categories.includes(category) ? category : "All",
    query: parameters.get("q")?.trim() ?? "",
  };
}

export default function BlogDirectoryClient({ blogs, categories }: Props) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    const syncFromAddress = () => {
      const next = readBlogState(categories);
      setSelectedCategory(next.category);
      setQuery(next.query);
      setSearchInput(next.query);
    };
    syncFromAddress();
    window.addEventListener("popstate", syncFromAddress);
    return () => window.removeEventListener("popstate", syncFromAddress);
  }, [categories]);

  const filteredBlogs = useMemo(() => {
    const keyword = query.toLowerCase();
    return blogs.filter((blog) =>
      (selectedCategory === "All" || blog.category === selectedCategory) &&
      (!keyword || `${blog.title} ${blog.description}`.toLowerCase().includes(keyword)),
    );
  }, [blogs, query, selectedCategory]);

  function updateAddress(nextCategory: string, nextQuery: string) {
    const parameters = new URLSearchParams();
    if (nextCategory !== "All") parameters.set("category", nextCategory);
    if (nextQuery) parameters.set("q", nextQuery);
    const suffix = parameters.size ? `?${parameters.toString()}` : "";
    window.history.pushState({}, "", `/blog${suffix}`);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchInput.trim();
    setQuery(nextQuery);
    updateAddress(selectedCategory, nextQuery);
  }

  function chooseCategory(category: string) {
    setSelectedCategory(category);
    updateAddress(category, query);
  }

  return <>
    <form onSubmit={submitSearch} className="mb-10 flex flex-col gap-3 sm:flex-row">
      <label htmlFor="blog-search" className="sr-only">Search articles</label>
      <input id="blog-search" type="search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search guides, formulas, tutorials..." className="min-w-0 flex-1 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition focus:border-[#1f3a5c] focus:outline-none dark:border-slate-700 dark:bg-slate-900" />
      <button type="submit" className="rounded-2xl bg-[#1f3a5c] px-6 py-3 font-semibold text-white transition hover:bg-[#162a43]">Search</button>
    </form>

    <nav aria-label="Blog categories" className="mb-10 flex flex-wrap gap-3">
      {categories.map((category) => <button key={category} type="button" onClick={() => chooseCategory(category)} aria-pressed={selectedCategory === category} className={`rounded-full px-5 py-2 text-sm font-medium transition-all ${selectedCategory === category ? "bg-[#1f3a5c] text-white shadow-sm" : "border border-stone-200 bg-white text-stone-600 hover:bg-[#faf7f0] hover:text-[#1f3a5c] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{category}</button>)}
    </nav>

    <section>
      <div className="mb-8 flex items-center justify-between"><h2 className="font-serif text-2xl font-semibold text-[#26364a] dark:text-white">Latest Articles</h2><span className="text-sm text-stone-500 dark:text-slate-400">{filteredBlogs.length} Articles</span></div>
      {filteredBlogs.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filteredBlogs.map((blog) => <BlogCard key={blog.slug} blog={blog} />)}</div> : <div className="rounded-2xl border border-dashed border-stone-300 py-16 text-center dark:border-slate-700"><h3 className="font-serif text-lg font-semibold text-[#26364a] dark:text-white">No Articles Found</h3><p className="mt-2 text-stone-500 dark:text-slate-400">Try another category or search keyword.</p></div>}
    </section>
  </>;
}
