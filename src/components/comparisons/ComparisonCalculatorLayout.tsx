import type { ReactNode } from "react";

type OptionCard = {
  eyebrow?: string;
  title: string;
  badge: string;
  tone: "sky" | "emerald";
  children: ReactNode;
};

function Option({ option }: { option: OptionCard }) {
  const isRent = option.tone === "sky";
  const border = isRent ? "border-sky-200 dark:border-sky-900/60" : "border-emerald-200 dark:border-emerald-900/60";
  const eyebrow = isRent ? "text-sky-700 dark:text-sky-300" : "text-emerald-700 dark:text-emerald-300";
  const badge = isRent ? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200";
  return <section className={`rounded-2xl border bg-white p-5 shadow-sm dark:bg-slate-900 sm:p-6 ${border}`}><div className="flex items-start justify-between gap-3"><div>{option.eyebrow && <p className={`text-xs font-bold uppercase tracking-[0.16em] ${eyebrow}`}>{option.eyebrow}</p>}<h3 className={`${option.eyebrow ? "mt-1" : ""} text-2xl font-bold text-[#172a45] dark:text-white`}>{option.title}</h3></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${badge}`}>{option.badge}</span></div>{option.children}</section>;
}

/** Shared visual shell for every future DevCalc comparison calculator. */
export default function ComparisonCalculatorLayout({ left, right }: { left: OptionCard; right: OptionCard }) {
  return <div className="relative grid gap-3 lg:grid-cols-[minmax(0,1fr)_52px_minmax(0,1fr)] lg:items-stretch"><Option option={left} /><div className="relative flex items-center justify-center lg:min-h-full"><span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#faf7f0] bg-[#172a45] text-sm font-black text-white shadow-lg dark:border-slate-950">VS</span></div><Option option={right} /></div>;
}
