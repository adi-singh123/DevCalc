"use client";

import { useMemo, useState } from "react";
import ComparisonCalculatorLayout from "@/src/components/comparisons/ComparisonCalculatorLayout";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function amount(value: string) { return Number(value.replace(/,/g, "")); }
function emi(principal: number, annualRate: number, months: number) {
  const rate = annualRate / 1200;
  return rate === 0 ? principal / months : principal * rate * (1 + rate) ** months / ((1 + rate) ** months - 1);
}

export default function RentVsBuyCalculator() {
  const [price, setPrice] = useState("6000000");
  const [downPayment, setDownPayment] = useState("20");
  const [rate, setRate] = useState("8.5");
  const [term, setTerm] = useState("20");
  const [rent, setRent] = useState("22000");
  const [rentGrowth, setRentGrowth] = useState("5");
  const [appreciation, setAppreciation] = useState("5");
  const [returnRate, setReturnRate] = useState("8");
  const [purchaseCosts, setPurchaseCosts] = useState("8");
  const [maintenance, setMaintenance] = useState("1");
  const [horizon, setHorizon] = useState("10");
  const [compared, setCompared] = useState(false);

  const result = useMemo(() => {
    const values = [price, downPayment, rate, term, rent, rentGrowth, appreciation, returnRate, purchaseCosts, maintenance, horizon].map(amount);
    if (values.some((value) => !Number.isFinite(value) || value < 0) || values[0] <= 0 || values[1] >= 100 || values[3] < 1 || values[3] > 40 || values[10] < 1 || values[10] > 30) return null;
    const [propertyPrice, downPercent, annualRate, loanYears, monthlyRent, annualRentGrowth, annualAppreciation, annualReturn, costsPercent, maintenancePercent, stayYears] = values;
    const down = propertyPrice * downPercent / 100;
    const purchaseCost = propertyPrice * costsPercent / 100;
    const loan = propertyPrice - down;
    const monthlyEmi = emi(loan, annualRate, loanYears * 12);
    let balance = loan;
    let rentTotal = 0; let invested = down + purchaseCost; let breakEven: number | null = null;
    const rows = Array.from({ length: Math.min(Math.round(stayYears), 30) }, (_, index) => {
      const year = index + 1;
      const annualRent = monthlyRent * 12 * (1 + annualRentGrowth / 100) ** index;
      const annualMaintenance = propertyPrice * maintenancePercent / 100 * (1 + annualAppreciation / 100) ** index;
      let annualInterest = 0; let annualPrincipal = 0;
      for (let month = 0; month < 12 && balance > 0; month += 1) {
        const interest = balance * annualRate / 1200;
        const principal = Math.min(balance, Math.max(0, monthlyEmi - interest));
        balance -= principal; annualInterest += interest; annualPrincipal += principal;
      }
      rentTotal += annualRent;
      // A renter invests the cash not used for the down payment/purchase costs,
      // then invests or withdraws the annual difference between both housing costs.
      invested = (invested + annualRent - (annualInterest + annualPrincipal + annualMaintenance)) * (1 + annualReturn / 100);
      const homeValue = propertyPrice * (1 + annualAppreciation / 100) ** year;
      const buyPosition = homeValue - Math.max(0, balance);
      const rentPosition = invested;
      if (breakEven === null && buyPosition >= rentPosition) breakEven = year;
      return { year, homeValue, balance: Math.max(0, balance), rentTotal, buyPosition, rentPosition };
    });
    const last = rows.at(-1)!;
    return { propertyPrice, down, purchaseCost, loan, monthlyEmi, breakEven, rows, last };
  }, [appreciation, downPayment, horizon, maintenance, price, purchaseCosts, rate, rent, rentGrowth, returnRate, term]);

  const field = "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-[#1f3a5c] focus:ring-2 focus:ring-blue-100";
  const input = (label: string, value: string, set: (value: string) => void, suffix = "") => <label className="text-sm font-semibold text-slate-700 dark:text-slate-100">{label}<div className="relative"><input className={field} value={value} inputMode="decimal" onChange={(event) => set(event.target.value)} /><span className="pointer-events-none absolute bottom-3 right-3 text-xs text-slate-500 dark:text-slate-300">{suffix}</span></div></label>;

  return <section className="rounded-3xl border border-stone-200 bg-[#faf7f0] p-4 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-7">
    <ComparisonCalculatorLayout left={{ title: "Renting", badge: "Flexible", tone: "sky", children: <><div className="mt-5 grid gap-4 sm:grid-cols-2">{input("Monthly rent", rent, setRent, "₹ / month")}{input("Annual rent increase", rentGrowth, setRentGrowth, "%")}{input("Years you expect to stay", horizon, setHorizon, "years")}{input("Investment return on saved cash", returnRate, setReturnRate, "% / year")}</div><p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">Your renter result assumes the cash not used for a down payment and purchase costs can be invested.</p></> }} right={{ title: "Buying", badge: "Build equity", tone: "emerald", children: <><div className="mt-5 grid gap-4 sm:grid-cols-2">{input("Home price", price, setPrice, "₹")}{input("Down payment", downPayment, setDownPayment, "%")}{input("Loan interest rate", rate, setRate, "% / year")}{input("Loan term", term, setTerm, "years")}{input("Years you expect to stay", horizon, setHorizon, "years")}{input("Property appreciation", appreciation, setAppreciation, "% / year")}</div><details className="mt-4 rounded-xl border border-stone-200 p-3 dark:border-slate-700"><summary className="cursor-pointer text-sm font-semibold text-[#172a45] dark:text-white">More ownership costs</summary><div className="mt-4 grid gap-4 sm:grid-cols-2">{input("Purchase costs", purchaseCosts, setPurchaseCosts, "% of price")}{input("Annual maintenance", maintenance, setMaintenance, "% of price")}</div></details></> }} />
    <div className="mt-6 text-center"><button type="button" onClick={() => setCompared(true)} className="cursor-pointer rounded-xl bg-[#172a45] px-7 py-3 font-bold text-white shadow-sm transition hover:bg-[#102139]">Compare Renting and Buying</button></div>
    {compared && <div className="mt-6 rounded-2xl bg-[#172a45] p-5 text-white sm:p-6"><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Your comparison result</p>{result ? <><p className="mt-3 text-2xl font-bold">{result.breakEven ? `Buying reaches the estimate in year ${result.breakEven}` : "No break-even point within the selected stay period"}</p><p className="mt-3 text-sm leading-6 text-blue-100">The result compares home equity with the investment value available to a renter under the assumptions you entered.</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-blue-100">Estimated monthly EMI</p><p className="mt-1 text-xl font-bold">{rupees.format(result.monthlyEmi)}</p></div><div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-blue-100">Upfront buying cash</p><p className="mt-1 text-xl font-bold">{rupees.format(result.down + result.purchaseCost)}</p></div></div></> : <p className="mt-4 text-sm text-red-200">Enter a positive home price, a down payment below 100%, a 1–40 year loan term and a 1–30 year stay period.</p>}</div>}
    {compared && result && <div className="mt-8 overflow-x-auto"><h2 className="text-xl font-bold text-[#172a45] dark:text-white">Year-by-year view</h2><table className="mt-4 w-full min-w-[760px] text-left text-sm"><thead className="bg-stone-100 text-slate-700 dark:bg-slate-800 dark:text-slate-100"><tr>{["Year", "Home value", "Loan balance", "Rent paid so far", "Home equity", "Renter investment value"].map((heading) => <th key={heading} className="px-3 py-3 font-bold">{heading}</th>)}</tr></thead><tbody>{result.rows.map((row) => <tr key={row.year} className="border-b border-stone-100 dark:border-slate-800"><td className="px-3 py-3 font-semibold">{row.year}</td><td className="px-3 py-3">{rupees.format(row.homeValue)}</td><td className="px-3 py-3">{rupees.format(row.balance)}</td><td className="px-3 py-3">{rupees.format(row.rentTotal)}</td><td className="px-3 py-3">{rupees.format(row.buyPosition)}</td><td className="px-3 py-3">{rupees.format(row.rentPosition)}</td></tr>)}</tbody></table><p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">“Home equity” is home value minus remaining loan. “Renter investment value” starts with the cash not spent on buying, then adds or subtracts the yearly difference between rent and ownership costs at the chosen return. Both are simplified estimates, not cash in hand.</p></div>}
  </section>;
}
