"use client";

import { useMemo, useState } from "react";
import ComparisonCalculatorLayout from "@/src/components/comparisons/ComparisonCalculatorLayout";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function number(value: string) {
  return Number(value.replace(/,/g, ""));
}

export default function SimpleVsCompoundInterestCalculator() {
  const [principal, setPrincipal] = useState("100000");
  const [rate, setRate] = useState("8");
  const [years, setYears] = useState("5");
  const [frequency, setFrequency] = useState("1");
  const [compared, setCompared] = useState(false);

  const result = useMemo(() => {
    const p = number(principal);
    const annualRate = number(rate);
    const term = number(years);
    const compounds = number(frequency);
    if (![p, annualRate, term, compounds].every(Number.isFinite) || p <= 0 || annualRate < 0 || term <= 0 || term > 100 || ![1, 2, 4, 12, 365].includes(compounds)) return null;
    const simpleInterest = p * annualRate * term / 100;
    const simpleTotal = p + simpleInterest;
    const compoundTotal = p * (1 + annualRate / (100 * compounds)) ** (compounds * term);
    const compoundInterest = compoundTotal - p;
    const yearly = Array.from({ length: Math.ceil(term) }, (_, index) => {
      const completedYears = Math.min(index + 1, term);
      const simple = p * (1 + annualRate * completedYears / 100);
      const compound = p * (1 + annualRate / (100 * compounds)) ** (compounds * completedYears);
      return { year: completedYears, simple, compound, difference: compound - simple };
    });
    return { simpleInterest, simpleTotal, compoundInterest, compoundTotal, difference: compoundTotal - simpleTotal, yearly };
  }, [frequency, principal, rate, years]);

  const inputClass = "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-[#1f3a5c] focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-950 dark:text-white";
  const field = (label: string, value: string, onChange: (value: string) => void, suffix = "") => <label className="text-sm font-semibold text-slate-700 dark:text-slate-100">{label}<div className="relative"><input className={inputClass} value={value} inputMode="decimal" onChange={(event) => onChange(event.target.value)} /><span className="pointer-events-none absolute bottom-3 right-3 text-xs text-slate-500 dark:text-slate-300">{suffix}</span></div></label>;

  return <section className="rounded-3xl border border-stone-200 bg-[#faf7f0] p-4 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-7">
    <ComparisonCalculatorLayout
      left={{ title: "Simple Interest", badge: "Linear growth", tone: "sky", children: <><div className="mt-5 grid gap-4">{field("Principal amount", principal, setPrincipal, "₹")}{field("Annual interest rate", rate, setRate, "%")}{field("Time period", years, setYears, "years")}</div><p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">Interest is calculated only on the original principal: P × R × T ÷ 100.</p></> }}
      right={{ title: "Compound Interest", badge: "Interest on interest", tone: "emerald", children: <><div className="mt-5 grid gap-4">{field("Principal amount", principal, setPrincipal, "₹")}{field("Annual interest rate", rate, setRate, "%")}{field("Time period", years, setYears, "years")}<label className="text-sm font-semibold text-slate-700 dark:text-slate-100">Compounding frequency<select className={inputClass} value={frequency} onChange={(event) => setFrequency(event.target.value)}><option value="1">Yearly</option><option value="2">Half-yearly</option><option value="4">Quarterly</option><option value="12">Monthly</option><option value="365">Daily</option></select></label></div><p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">Each compounding period adds earned interest to the balance before the next calculation.</p></> }}
    />
    <div className="mt-6 text-center"><button type="button" onClick={() => setCompared(true)} className="cursor-pointer rounded-xl bg-[#172a45] px-7 py-3 font-bold text-white shadow-sm transition hover:bg-[#102139]">Compare Interest Growth</button></div>
    {compared && <div className="mt-6 rounded-2xl bg-[#172a45] p-5 text-white sm:p-6">{result ? <><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Your comparison result</p><p className="mt-3 text-2xl font-bold">Compound interest earns {rupees.format(result.difference)} more over {years} year{number(years) === 1 ? "" : "s"}</p><p className="mt-3 text-sm leading-6 text-blue-100">At the same principal and stated rate, compounding creates additional growth because past interest also starts earning interest.</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-blue-100">Simple-interest maturity value</p><p className="mt-1 text-xl font-bold">{rupees.format(result.simpleTotal)}</p><p className="mt-1 text-xs text-blue-100">Interest: {rupees.format(result.simpleInterest)}</p></div><div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-blue-100">Compound-interest maturity value</p><p className="mt-1 text-xl font-bold">{rupees.format(result.compoundTotal)}</p><p className="mt-1 text-xs text-blue-100">Interest: {rupees.format(result.compoundInterest)}</p></div></div></> : <p className="text-sm text-red-200">Enter a positive principal, a non-negative rate, 1–100 years, and a valid compounding frequency.</p>}</div>}
    {compared && result && <div className="mt-8 overflow-x-auto"><h2 className="text-xl font-bold text-[#172a45] dark:text-white">Growth by year</h2><table className="mt-4 w-full min-w-[620px] text-left text-sm"><thead className="bg-stone-100 text-slate-700 dark:bg-slate-800 dark:text-slate-100"><tr>{["Year", "Simple-interest value", "Compound-interest value", "Extra from compounding"].map((heading) => <th key={heading} className="px-3 py-3 font-bold">{heading}</th>)}</tr></thead><tbody>{result.yearly.map((row) => <tr key={row.year} className="border-b border-stone-100 dark:border-slate-800"><td className="px-3 py-3 font-semibold">{row.year}</td><td className="px-3 py-3">{rupees.format(row.simple)}</td><td className="px-3 py-3">{rupees.format(row.compound)}</td><td className="px-3 py-3">{rupees.format(row.difference)}</td></tr>)}</tbody></table></div>}
  </section>;
}
