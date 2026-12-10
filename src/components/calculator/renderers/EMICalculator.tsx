"use client";

import { useEffect, useMemo, useState } from "react";
import ResultsSection from "../ResultsSection";
import EmiAssistanceLeadForm from "../EmiAssistanceLeadForm";

type Mode = "emi" | "home-loan";
const rupees = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

export default function EMICalculator() {
  const [mode, setMode] = useState<Mode>("emi");
  const [loanAmount, setLoanAmount] = useState("");
  const [propertyPrice, setPropertyPrice] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [leadFormOpen, setLeadFormOpen] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") !== "home-loan") return;
    const timer = window.setTimeout(() => setMode("home-loan"), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const data = useMemo(() => {
    if (!submitted || !interestRate || !tenure) return null;
    const property = Number(propertyPrice);
    const down = Number(downPayment || 0);
    const principal = mode === "home-loan" ? property - down : Number(loanAmount);
    const annualRate = Number(interestRate);
    const years = Number(tenure);
    if (!Number.isFinite(principal) || principal <= 0 || annualRate <= 0 || years <= 0) return null;
    if (mode === "home-loan" && (!property || property <= 0 || down < 0 || down >= property)) return null;
    const months = years * 12;
    const monthlyRate = annualRate / 1200;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = emi * months;
    return { principal, annualRate, years, down, emi, totalPayment, totalInterest: totalPayment - principal };
  }, [downPayment, interestRate, loanAmount, mode, propertyPrice, submitted, tenure]);

  const results = data ? [
    { label: "Monthly EMI", value: rupees(data.emi), highlight: true },
    ...(mode === "home-loan" ? [{ label: "Home Loan Required", value: rupees(data.principal) }, { label: "Down Payment", value: rupees(data.down) }] : []),
    { label: "Total Interest", value: rupees(data.totalInterest) },
    { label: "Total Repayment", value: rupees(data.totalPayment) },
  ] : [];

  const switchMode = (next: Mode) => { setMode(next); setSubmitted(false); setLeadFormOpen(false); };
  const reset = () => { setLoanAmount(""); setPropertyPrice(""); setDownPayment(""); setInterestRate(""); setTenure(""); setSubmitted(false); setLeadFormOpen(false); };
  const invalidHomeLoan = mode === "home-loan" && submitted && !data;
  const calculate = () => {
    setSubmitted(true);
    if (mode !== "home-loan") return;
    const property = Number(propertyPrice);
    const down = Number(downPayment || 0);
    const rate = Number(interestRate);
    const years = Number(tenure);
    setLeadFormOpen(Boolean(property > 0 && down >= 0 && down < property && rate > 0 && years > 0));
  };

  return <div id="calculator" className="calculator-panel mt-8 rounded-3xl border bg-white p-6 shadow-sm">
    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1" role="tablist" aria-label="Calculator type">
      <button type="button" role="tab" aria-selected={mode === "emi"} onClick={() => switchMode("emi")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === "emi" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-white"}`}>EMI Calculator</button>
      <button type="button" role="tab" aria-selected={mode === "home-loan"} onClick={() => switchMode("home-loan")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === "home-loan" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-white"}`}>Home Loan EMI</button>
    </div>
    <p className="mt-4 text-slate-600">{mode === "home-loan" ? "Estimate your home-loan amount, monthly EMI, down payment, interest, and total repayment." : "Calculate monthly EMI, total interest, and total repayment amount instantly."}</p>

    {mode === "home-loan" ? <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="block font-medium">Property Price (₹)<input type="number" min="1" value={propertyPrice} onChange={(event) => setPropertyPrice(event.target.value)} placeholder="5000000" className="mt-2 w-full rounded-xl border p-3" /></label>
      <label className="block font-medium">Down Payment (₹)<input type="number" min="0" value={downPayment} onChange={(event) => setDownPayment(event.target.value)} placeholder="1000000" className="mt-2 w-full rounded-xl border p-3" /><span className="mt-1 block text-xs font-normal text-slate-500">Amount you will pay yourself.</span></label>
    </div> : <label className="mt-6 block font-medium">Loan Amount (₹)<input type="number" min="1" value={loanAmount} onChange={(event) => setLoanAmount(event.target.value)} placeholder="1000000" className="mt-2 w-full rounded-xl border p-3" /></label>}

    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="block font-medium">Interest Rate (% per year)<input type="number" min="0.01" step="0.01" value={interestRate} onChange={(event) => setInterestRate(event.target.value)} placeholder="8.5" className="mt-2 w-full rounded-xl border p-3" /></label>
      <label className="block font-medium">Loan Tenure (Years)<input type="number" min="1" max="40" step="1" value={tenure} onChange={(event) => setTenure(event.target.value)} placeholder="20" className="mt-2 w-full rounded-xl border p-3" /></label>
    </div>
    <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={calculate} className="cursor-pointer rounded-xl bg-black px-6 py-3 text-white transition hover:bg-slate-800">Calculate {mode === "home-loan" ? "Home Loan EMI" : "EMI"}</button><button type="button" onClick={reset} className="cursor-pointer rounded-xl border px-6 py-3 transition hover:bg-gray-100">Reset</button></div>
    {invalidHomeLoan && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700" role="alert">Enter a property price and a down payment lower than that price.</p>}
    {data && <><div className="mt-8 rounded-2xl border bg-green-50 p-6 text-center"><h3 className="text-xl font-semibold">{mode === "home-loan" ? "Home Loan Summary" : "EMI Summary"}</h3><p className="mt-3 text-slate-700">Monthly EMI: <strong>{rupees(data.emi)}</strong></p><p className="mt-2 text-slate-600">Total interest: {rupees(data.totalInterest)}</p></div><ResultsSection title={mode === "home-loan" ? "Home Loan EMI Results" : "EMI Results"} results={results} calculatorName={mode === "home-loan" ? "Home Loan EMI Results" : "EMI Results"} /></>}
    {mode === "home-loan" && data && <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5"><h3 className="text-lg font-semibold text-slate-900">Need help with a home loan?</h3><p className="mt-2 text-sm leading-6 text-slate-600">Send this estimate to the DevCalc assistance team and request a call. This is an enquiry only, not a loan offer or approval.</p><button type="button" onClick={() => setLeadFormOpen(true)} className="mt-4 rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-700">Request home-loan assistance</button></section>}
    {mode === "home-loan" && data && <EmiAssistanceLeadForm open={leadFormOpen} onClose={() => setLeadFormOpen(false)} snapshot={{ loanAmount: data.principal, annualInterestRate: data.annualRate, tenureYears: data.years, estimatedEmi: data.emi }} />}
  </div>;
}
