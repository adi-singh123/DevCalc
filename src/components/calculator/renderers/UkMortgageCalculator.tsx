"use client";

import { useMemo, useState } from "react";

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 2 });
const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

type YearRow = { year: number; opening: number; interest: number; principal: number; closing: number; paid: number };

function buildSchedule(principal: number, annualRate: number, years: number, monthlyPayment: number): YearRow[] {
  let balance = principal;
  const rate = annualRate / 1200;
  const rows: YearRow[] = [];
  for (let year = 1; year <= years; year += 1) {
    const opening = balance;
    let interest = 0; let principalPaid = 0;
    for (let month = 0; month < 12 && balance > 0.005; month += 1) {
      const monthInterest = balance * rate;
      const monthPrincipal = Math.min(balance, Math.max(0, monthlyPayment - monthInterest));
      interest += monthInterest; principalPaid += monthPrincipal; balance -= monthPrincipal;
    }
    rows.push({ year, opening, interest, principal: principalPaid, closing: Math.max(0, balance), paid: interest + principalPaid });
  }
  return rows;
}

export default function UkMortgageCalculator() {
  const [price, setPrice] = useState("500000");
  const [deposit, setDeposit] = useState("25");
  const [term, setTerm] = useState("25");
  const [rate, setRate] = useState("5");
  const [insurance, setInsurance] = useState("2500");
  const [otherCosts, setOtherCosts] = useState("0");
  const [submitted, setSubmitted] = useState(true);
  const result = useMemo(() => {
    const propertyPrice = Number(price); const depositPercent = Number(deposit); const years = Number(term); const annualRate = Number(rate);
    const annualInsurance = Number(insurance) || 0; const annualOther = Number(otherCosts) || 0;
    if (![propertyPrice, depositPercent, years, annualRate].every(Number.isFinite) || propertyPrice <= 0 || depositPercent < 0 || depositPercent >= 100 || years <= 0 || years > 50 || annualRate < 0 || annualRate > 30) return null;
    const loan = propertyPrice * (1 - depositPercent / 100); const months = years * 12; const monthlyRate = annualRate / 1200;
    const repayment = monthlyRate === 0 ? loan / months : loan * monthlyRate / (1 - (1 + monthlyRate) ** -months);
    const interestOnly = loan * monthlyRate;
    const schedule = buildSchedule(loan, annualRate, years, repayment);
    const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0);
    const monthlyExtras = (annualInsurance + annualOther) / 12;
    return { propertyPrice, depositAmount: propertyPrice - loan, loan, years, repayment, interestOnly, monthlyExtras, totalInterest, totalPaid: loan + totalInterest, schedule };
  }, [deposit, insurance, otherCosts, price, rate, term]);
  const reset = () => { setPrice("500000"); setDeposit("25"); setTerm("25"); setRate("5"); setInsurance("2500"); setOtherCosts("0"); setSubmitted(false); };
  const field = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
  return <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6"><p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Estimate a UK repayment mortgage using pounds sterling. Optional annual costs are included in the monthly out-of-pocket view, but are not paid to the mortgage lender.</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <label className="text-sm font-semibold">Property price (£)<input className={field} value={price} inputMode="decimal" onChange={(e) => setPrice(e.target.value)} /></label>
    <label className="text-sm font-semibold">Deposit (%)<input className={field} value={deposit} inputMode="decimal" onChange={(e) => setDeposit(e.target.value)} /></label>
    <label className="text-sm font-semibold">Mortgage term (years)<input className={field} value={term} inputMode="numeric" onChange={(e) => setTerm(e.target.value)} /></label>
    <label className="text-sm font-semibold">Interest rate (% yearly)<input className={field} value={rate} inputMode="decimal" onChange={(e) => setRate(e.target.value)} /></label>
  </div><details className="mt-5 rounded-xl border border-slate-200 p-4 dark:border-slate-700"><summary className="cursor-pointer font-semibold">Optional annual household costs</summary><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Home insurance (£/year)<input className={field} value={insurance} inputMode="decimal" onChange={(e) => setInsurance(e.target.value)} /></label><label className="text-sm font-semibold">Other recurring costs (£/year)<input className={field} value={otherCosts} inputMode="decimal" onChange={(e) => setOtherCosts(e.target.value)} /></label></div></details><div className="mt-6 flex flex-col gap-3 sm:flex-row"><button onClick={() => setSubmitted(true)} className="rounded-xl bg-[#1f3a5c] px-6 py-3 font-semibold text-white hover:bg-[#162a43]">Calculate mortgage</button><button onClick={reset} className="rounded-xl border border-slate-300 px-6 py-3 font-semibold dark:border-slate-700">Reset</button></div>
  {submitted && !result && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Enter a positive price, a deposit below 100%, a 1–50 year term and a valid annual rate.</p>}
  {submitted && result && <><div className="mt-8 grid gap-4 lg:grid-cols-2"><div className="rounded-2xl bg-[#1f3a5c] p-5 text-white"><p className="text-sm font-semibold uppercase tracking-wide text-blue-100">Repayment mortgage</p><p className="mt-2 text-3xl font-bold">{money.format(result.repayment)}</p><p className="mt-1 text-sm text-blue-100">Monthly mortgage payment</p></div><div className="rounded-2xl bg-emerald-700 p-5 text-white"><p className="text-sm font-semibold uppercase tracking-wide text-emerald-100">Interest-only comparison</p><p className="mt-2 text-3xl font-bold">{money.format(result.interestOnly)}</p><p className="mt-1 text-sm text-emerald-100">Monthly interest; the {money.format(result.loan)} capital remains due at term end</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[{l:"Mortgage amount",v:money.format(result.loan)},{l:"Deposit",v:money.format(result.depositAmount)},{l:"Total interest",v:money.format(result.totalInterest)},{l:"Monthly with optional costs",v:money.format(result.repayment + result.monthlyExtras)}].map((item) => <div key={item.l} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><p className="text-xs font-semibold uppercase text-slate-500">{item.l}</p><p className="mt-2 text-lg font-bold">{item.v}</p></div>)}</div><div className="mt-8 overflow-x-auto"><h2 className="font-serif text-2xl font-semibold">Annual repayment schedule</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">This assumes the rate and payment stay unchanged for the full term. A fixed deal ending, variable rate change, overpayment or lender fees will change the real schedule.</p><table className="mt-4 w-full min-w-[720px] text-sm"><thead className="bg-[#1f3a5c] text-left text-white"><tr>{["Year","Opening balance","Interest paid","Principal paid","Ending balance"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{result.schedule.map((row) => <tr key={row.year} className="border-b border-slate-200 dark:border-slate-700"><td className="px-4 py-3">{row.year}</td><td className="px-4 py-3">{money.format(row.opening)}</td><td className="px-4 py-3">{money.format(row.interest)}</td><td className="px-4 py-3">{money.format(row.principal)}</td><td className="px-4 py-3 font-semibold">{money.format(row.closing)}</td></tr>)}</tbody></table></div></>}</section>;
}
