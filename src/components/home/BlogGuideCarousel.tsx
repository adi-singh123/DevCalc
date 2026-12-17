"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react";

import type { BlogSummary } from "@/src/types/blog";
import { formatBlogDate } from "@/src/utils/formatBlogDate";

/* eslint-disable @next/next/no-img-element -- Blog images can be CMS-controlled remote URLs outside the static Next image allowlist. */

export default function BlogGuideCarousel({ articles }: { articles: BlogSummary[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number) => {
    const next = (index + articles.length) % articles.length;
    const track = trackRef.current;
    const card = track?.children.item(next) as HTMLElement | null;
    // Never use scrollIntoView here: when this carousel is above the viewport,
    // browsers may scroll the whole document back to the carousel. Only move
    // the carousel's own horizontal scroll position.
    if (track && card) {
      track.scrollTo({
        left: card.offsetLeft - track.offsetLeft,
        behavior: "smooth",
      });
    }
    setActive(next);
  }, [articles.length]);

  useEffect(() => {
    if (paused || articles.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => goTo(active + 1), 5200);
    return () => window.clearInterval(timer);
  }, [active, articles.length, goTo, paused]);

  function updateActiveFromScroll() {
    const track = trackRef.current;
    if (!track) return;
    const left = track.getBoundingClientRect().left;
    let closest = 0;
    let distance = Number.POSITIVE_INFINITY;
    Array.from(track.children).forEach((card, index) => {
      const difference = Math.abs((card as HTMLElement).getBoundingClientRect().left - left);
      if (difference < distance) { distance = difference; closest = index; }
    });
    setActive(closest);
  }

  return <div className="relative mt-8" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div ref={trackRef} onScroll={updateActiveFromScroll} className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {articles.map((article) => <article key={article.slug} className="group w-[86vw] shrink-0 snap-start overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#1f3a5c]/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:w-[390px] lg:w-[calc((100%-2.5rem)/3)]">
        <Link href={`/blog/${article.slug}`} className="block" aria-label={`Read ${article.title}`}><div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#1f3a5c] to-[#42678c]">{article.image ? <img src={article.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" /> : <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_20%,rgba(255,255,255,.22),transparent_25%)] p-5 text-white"><span className="text-sm font-semibold uppercase tracking-[0.16em]">DevCalc Guide</span></div>}<span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">{article.category}</span></div></Link>
        <div className="p-5"><h3 className="line-clamp-2 font-serif text-xl font-semibold leading-snug text-[#26364a] transition group-hover:text-[#1f3a5c] dark:text-white dark:group-hover:text-blue-300"><Link href={`/blog/${article.slug}`}>{article.title}</Link></h3><p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600 dark:text-slate-400">{article.description}</p><div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-100 pt-4 text-xs text-stone-500 dark:border-slate-800 dark:text-slate-400"><span>By {article.author}</span><time dateTime={article.publishedDate} className="inline-flex shrink-0 items-center gap-1"><CalendarDays size={13} aria-hidden />{formatBlogDate(article.publishedDate)}</time></div></div>
      </article>)}
    </div>
  </div>;
}
