"use client";

import { useMemo, useState } from "react";
import ResultsSection from "../ResultsSection";

const rupees = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

export default function EMICalculator() {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const data = useMemo(() => {
    if (!submitted || !loanAmount || !interestRate || !tenure) return null;
    const principal = Number(loanAmount);
    const annualRate = Number(interestRate);
    const years = Number(tenure);
    if (!Number.isFinite(principal) || principal <= 0 || annualRate <= 0 || years <= 0) return null;
    const months = years * 12;
    const monthlyRate = annualRate / 1200;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = emi * months;
    return { principal, annualRate, years, emi, totalPayment, totalInterest: totalPayment - principal };
  }, [interestRate, loanAmount, submitted, tenure]);

  const results = data ? [
    { label: "Monthly EMI", value: rupees(data.emi), highlight: true },
    { label: "Total Interest", value: rupees(data.totalInterest) },
    { label: "Total Repayment", value: rupees(data.totalPayment) },
  ] : [];

  const reset = () => { setLoanAmount(""); setInterestRate(""); setTenure(""); setSubmitted(false); };

  return <div id="calculator" className="calculator-panel mt-8 rounded-3xl border bg-white p-6 shadow-sm">
    <p className="text-slate-600">Calculate monthly EMI, total interest, and total repayment amount instantly.</p>

    <label className="mt-6 block font-medium">Loan Amount (₹)<input type="number" min="1" value={loanAmount} onChange={(event) => setLoanAmount(event.target.value)} placeholder="1000000" className="mt-2 w-full rounded-xl border p-3" /></label>

    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="block font-medium">Interest Rate (% per year)<input type="number" min="0.01" step="0.01" value={interestRate} onChange={(event) => setInterestRate(event.target.value)} placeholder="8.5" className="mt-2 w-full rounded-xl border p-3" /></label>
      <label className="block font-medium">Loan Tenure (Years)<input type="number" min="1" max="40" step="1" value={tenure} onChange={(event) => setTenure(event.target.value)} placeholder="20" className="mt-2 w-full rounded-xl border p-3" /></label>
    </div>
    <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => setSubmitted(true)} className="cursor-pointer rounded-xl bg-black px-6 py-3 text-white transition hover:bg-slate-800">Calculate EMI</button><button type="button" onClick={reset} className="cursor-pointer rounded-xl border px-6 py-3 transition hover:bg-gray-100">Reset</button></div>
    {data && <><div className="mt-8 rounded-2xl border bg-green-50 p-6 text-center"><h3 className="text-xl font-semibold">EMI Summary</h3><p className="mt-3 text-slate-700">Monthly EMI: <strong>{rupees(data.emi)}</strong></p><p className="mt-2 text-slate-600">Total interest: {rupees(data.totalInterest)}</p></div><ResultsSection title="EMI Results" results={results} calculatorName="EMI Results" /></>}
  </div>;
}
