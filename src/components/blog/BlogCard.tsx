import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

import type { BlogSummary } from "@/src/types/blog";
import { formatBlogDate } from "@/src/utils/formatBlogDate";

type Props = {
  blog: BlogSummary;
};

/* eslint-disable @next/next/no-img-element -- Blog images are CMS-controlled and may use remote image URLs. */

export default function BlogCard({ blog }: Props) {
  return (
    <Link
      href={`/blog/${blog.slug}`}
      className="
        group
        relative
        flex
        h-full
        flex-col
        overflow-hidden
        rounded-xl
        border
        border-stone-200
        bg-[#faf7f0]
        p-0
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-[#1f3a5c]/50
        hover:shadow-md
        dark:border-slate-700
        dark:bg-slate-900
      "
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#1f3a5c] to-[#42678c]">
        {blog.image ? <img src={blog.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" /> : <div className="flex h-full items-end bg-[radial-gradient(circle_at_75%_20%,rgba(255,255,255,.22),transparent_25%)] p-5 text-white"><span className="text-sm font-semibold uppercase tracking-[0.16em]">DevCalc Guide</span></div>}
        <span className="absolute left-4 top-4 inline-flex w-fit items-center rounded-full bg-slate-950/80 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">{blog.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-serif text-xl font-semibold leading-snug tracking-tight text-[#26364a] transition-colors group-hover:text-[#1f3a5c] dark:text-white dark:group-hover:text-blue-400">{blog.title}</h2>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-stone-600 dark:text-slate-400">{blog.description}</p>
        <div className="mt-5 border-t border-stone-200 pt-4 text-xs text-stone-500 dark:border-slate-800 dark:text-slate-400"><div className="flex items-center justify-between gap-3"><time dateTime={blog.publishedDate} className="flex items-center gap-1.5"><CalendarDays size={14} aria-hidden />{formatBlogDate(blog.publishedDate)}</time><span className="flex items-center gap-2">{blog.readingTime}<ArrowRight size={14} className="text-[#1f3a5c] transition-transform duration-300 group-hover:translate-x-1 dark:text-blue-400" /></span></div><span className="mt-2 block">By {blog.author}</span></div>
      </div>
    </Link>
  );
}
