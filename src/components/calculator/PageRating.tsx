"use client";

import { useEffect, useState } from "react";

type Props = {
  pagePath: string;
  initialAverage: number | null;
  initialCount: number;
  className?: string;
};

export default function PageRating({ pagePath, initialAverage, initialCount, className = "" }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [average, setAverage] = useState(initialAverage);
  const [count, setCount] = useState(initialCount);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;

    fetch(`/api/page-ratings?path=${encodeURIComponent(pagePath)}`, { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!active || !data?.summary) return;
        setAverage(data.summary.average ?? null);
        setCount(Number(data.summary.count ?? 0));
      })
      .catch(() => {
        // The server-rendered value remains visible if the optional refresh fails.
      });

    return () => { active = false; };
  }, [pagePath]);

  async function saveRating() {
    if (!selected || saving) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/page-ratings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: pagePath, rating: selected }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save your rating.");
      setAverage(data.summary.average); setCount(data.summary.count); setSubmitted(true); setMessage("Thanks — your rating was saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your rating.");
    } finally { setSaving(false); }
  }

  const shownAverage = average === null ? "—" : average.toFixed(1);
  return <section aria-labelledby="page-rating-title" className={`mt-8 w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>
    <h2 id="page-rating-title" className="text-lg font-bold text-slate-900 dark:text-white">Page rating</h2>
    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Was this page helpful?</p>
    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
      <div className="flex items-baseline gap-2"><strong className="text-3xl text-amber-500">{shownAverage}</strong><span className="text-sm font-semibold text-slate-500">/ 5</span></div>
      <div className="mt-2 flex gap-1" aria-label={average === null ? "No ratings yet" : `${average} out of 5 from ${count} ratings`}>{[1, 2, 3, 4, 5].map((star) => <span key={star} className={average !== null && star <= Math.round(average) ? "text-lg text-amber-400" : "text-lg text-slate-300"} aria-hidden>★</span>)}</div>
      <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{count ? `Based on ${count} rating${count === 1 ? "" : "s"}.` : "Be the first to rate this page."}</p>
    </div>
    <div className="mt-4"><p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Your rating</p><div className="mt-2 flex gap-1" role="radiogroup" aria-label="Choose a rating from 1 to 5">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" role="radio" aria-checked={selected === star} aria-label={`${star} star${star === 1 ? "" : "s"}`} onClick={() => setSelected(star)} className={`rounded-md px-1 text-2xl transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${selected !== null && star <= selected ? "text-amber-400" : "text-slate-300 hover:text-amber-300"}`}>★</button>)}</div></div>
    {!submitted && <button type="button" onClick={saveRating} disabled={!selected || saving} className="mt-4 w-full rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50">{saving ? "Saving…" : "Save rating"}</button>}
    {message && <p className={`mt-3 text-xs font-medium ${message.startsWith("Thanks") ? "text-emerald-700 dark:text-emerald-300" : "text-red-600"}`} role="status">{message}</p>}
  </section>;
}
