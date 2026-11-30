"use client";

import { useMemo, useState } from "react";
import ResultsSection from "../ResultsSection";

const inputClass = "w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white";
const labelClass = "mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-100";
const money = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

function numberFrom(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function FullFinalSettlementCalculator() {
  const [grossSalary, setGrossSalary] = useState("60000");
  const [basicDa, setBasicDa] = useState("30000");
  const [unpaidDays, setUnpaidDays] = useState("10");
  const [leaveDays, setLeaveDays] = useState("12");
  const [noticeDays, setNoticeDays] = useState("60");
  const [servedDays, setServedDays] = useState("30");
  const [leaveOffset, setLeaveOffset] = useState("0");
  const [divisor, setDivisor] = useState("30");
  const [gratuityYears, setGratuityYears] = useState("0");
  const [includeGratuity, setIncludeGratuity] = useState(false);
  const [bonusDue, setBonusDue] = useState("0");
  const [otherRecoveries, setOtherRecoveries] = useState("0");
  const [noticeBase, setNoticeBase] = useState<"gross" | "basic" | "custom">("gross");
  const [customNoticeBase, setCustomNoticeBase] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const values = useMemo(() => ({
    gross: numberFrom(grossSalary),
    basic: numberFrom(basicDa),
    unpaid: numberFrom(unpaidDays),
    leave: numberFrom(leaveDays),
    notice: numberFrom(noticeDays),
    served: numberFrom(servedDays),
    leaveOffset: numberFrom(leaveOffset),
    divisor: numberFrom(divisor),
    years: numberFrom(gratuityYears),
    bonus: numberFrom(bonusDue),
    recoveries: numberFrom(otherRecoveries),
    customNotice: numberFrom(customNoticeBase),
  }), [grossSalary, basicDa, unpaidDays, leaveDays, noticeDays, servedDays, leaveOffset, divisor, gratuityYears, bonusDue, otherRecoveries, customNoticeBase]);

  const valid = values.gross > 0 && values.basic >= 0 && values.basic <= values.gross &&
    values.divisor > 0 && values.divisor <= 31 &&
    [values.unpaid, values.leave, values.notice, values.served, values.leaveOffset, values.years, values.bonus, values.recoveries].every((value) => value >= 0) &&
    values.served <= values.notice && values.leaveOffset <= values.leave &&
    (noticeBase !== "custom" || values.customNotice > 0);

  const result = submitted && valid ? (() => {
    const dailyGross = values.gross / values.divisor;
    const dailyBasic = values.basic / values.divisor;
    const noticeSalary = noticeBase === "gross" ? values.gross : noticeBase === "basic" ? values.basic : values.customNotice;
    const shortfallDays = Math.max(0, values.notice - values.served);
    const netNoticeDays = Math.max(0, shortfallDays - values.leaveOffset);
    const salaryDue = dailyGross * values.unpaid;
    const leaveEncashment = dailyBasic * values.leave;
    const noticeRecovery = (noticeSalary / values.divisor) * netNoticeDays;
    const gratuity = includeGratuity && values.years > 0 ? (values.basic * 15 * values.years) / 26 : 0;
    const credits = salaryDue + leaveEncashment + gratuity + values.bonus;
    const deductions = noticeRecovery + values.recoveries;
    return { dailyGross, dailyBasic, noticeSalary, shortfallDays, netNoticeDays, salaryDue, leaveEncashment, noticeRecovery, gratuity, credits, deductions, netSettlement: credits - deductions };
  })() : null;

  function calculate() {
    if (!valid) {
      setError("Check the salary, day-count and leave details. Basic + DA cannot exceed gross salary, served days cannot exceed notice days, and the divisor must be between 1 and 31.");
      setSubmitted(false);
      return;
    }
    setError("");
    setSubmitted(true);
  }

  function reset() {
    setGrossSalary("60000"); setBasicDa("30000"); setUnpaidDays("10"); setLeaveDays("12");
    setNoticeDays("60"); setServedDays("30"); setLeaveOffset("0"); setDivisor("30");
    setGratuityYears("0"); setIncludeGratuity(false); setBonusDue("0"); setOtherRecoveries("0");
    setNoticeBase("gross"); setCustomNoticeBase(""); setSubmitted(false); setError("");
  }

  const update = (setter: (value: string) => void) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setter(event.target.value);
    setSubmitted(false);
  };

  const results = result ? [
    { label: result.netSettlement >= 0 ? "Estimated amount payable to you" : "Estimated amount recoverable from you", value: money(Math.abs(result.netSettlement)), highlight: true },
    { label: "Unpaid salary due", value: money(result.salaryDue) },
    { label: "Leave encashment estimate", value: money(result.leaveEncashment) },
    { label: "Gratuity estimate", value: money(result.gratuity) },
    { label: "Notice-period recovery", value: money(result.noticeRecovery) },
    { label: "Other recoveries", value: money(values.recoveries) },
  ] : [];

  return (
    <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-7">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Estimate your full and final settlement</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Use the salary base, divisor and recovery rules written in your appointment letter or HR policy. This tool creates an estimate, not a payroll or legal decision.</p>
      </div>

      <section className="mt-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">1. Salary and dues</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className={labelClass}>Monthly gross salary (₹)</label><input className={inputClass} type="number" min="1" value={grossSalary} onChange={update(setGrossSalary)} /></div>
          <div><label className={labelClass}>Monthly Basic + DA (₹)</label><input className={inputClass} type="number" min="0" value={basicDa} onChange={update(setBasicDa)} /><p className="mt-1 text-xs text-slate-500">Used for the leave and gratuity estimate.</p></div>
          <div><label className={labelClass}>Unpaid salary days</label><input className={inputClass} type="number" min="0" step="0.5" value={unpaidDays} onChange={update(setUnpaidDays)} /></div>
          <div><label className={labelClass}>Earned leave days to encash</label><input className={inputClass} type="number" min="0" step="0.5" value={leaveDays} onChange={update(setLeaveDays)} /></div>
          <div><label className={labelClass}>Bonus, incentive or reimbursement due (₹)</label><input className={inputClass} type="number" min="0" value={bonusDue} onChange={update(setBonusDue)} /></div>
          <div><label className={labelClass}>Other recoveries or deductions (₹)</label><input className={inputClass} type="number" min="0" value={otherRecoveries} onChange={update(setOtherRecoveries)} /></div>
        </div>
      </section>

      <section className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">2. Notice period and leave adjustment</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className={labelClass}>Notice period in your contract (days)</label><input className={inputClass} type="number" min="0" value={noticeDays} onChange={update(setNoticeDays)} /></div>
          <div><label className={labelClass}>Days you will serve</label><input className={inputClass} type="number" min="0" value={servedDays} onChange={update(setServedDays)} /></div>
          <div><label className={labelClass}>Earned leave used to offset notice (days)</label><input className={inputClass} type="number" min="0" step="0.5" value={leaveOffset} onChange={update(setLeaveOffset)} /><p className="mt-1 text-xs text-slate-500">Only enter this if HR confirms leave can offset notice.</p></div>
          <div><label className={labelClass}>Salary divisor in your policy</label><select className={inputClass} value={divisor} onChange={(event) => { setDivisor(event.target.value); setSubmitted(false); }}><option value="30">30 calendar days</option><option value="26">26 working days</option><option value="31">31 calendar days</option></select></div>
        </div>
        <fieldset className="mt-4"><legend className={labelClass}>Salary base for notice recovery</legend><div className="flex flex-wrap gap-3 text-sm"><label className="inline-flex items-center gap-2"><input type="radio" checked={noticeBase === "gross"} onChange={() => { setNoticeBase("gross"); setSubmitted(false); }} /> Gross salary</label><label className="inline-flex items-center gap-2"><input type="radio" checked={noticeBase === "basic"} onChange={() => { setNoticeBase("basic"); setSubmitted(false); }} /> Basic + DA</label><label className="inline-flex items-center gap-2"><input type="radio" checked={noticeBase === "custom"} onChange={() => { setNoticeBase("custom"); setSubmitted(false); }} /> Custom amount</label></div>{noticeBase === "custom" && <div className="mt-3 max-w-sm"><label className={labelClass}>Custom monthly recovery base (₹)</label><input className={inputClass} type="number" min="1" value={customNoticeBase} onChange={update(setCustomNoticeBase)} /></div>}</fieldset>
      </section>

      <section className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">3. Optional gratuity estimate</h3>
        <label className="mt-3 inline-flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200"><input className="mt-1" type="checkbox" checked={includeGratuity} onChange={(event) => { setIncludeGratuity(event.target.checked); setSubmitted(false); }} /><span>Include an illustrative gratuity estimate using <strong>15 × Basic + DA × completed years ÷ 26</strong>. Eligibility, forfeiture, employer coverage and statutory limits must be confirmed separately.</span></label>
        {includeGratuity && <div className="mt-4 max-w-sm"><label className={labelClass}>Completed years of service</label><input className={inputClass} type="number" min="0" step="1" value={gratuityYears} onChange={update(setGratuityYears)} /></div>}
      </section>

      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      <div className="mt-7 flex flex-wrap gap-3"><button type="button" onClick={calculate} className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800">Calculate settlement</button><button type="button" onClick={reset} className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900">Reset</button></div>

      {result && <>
        <ResultsSection title="Estimated settlement summary" results={results} calculatorName="Full and Final Settlement Calculator" />
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700"><div className="border-b bg-slate-50 px-5 py-4 dark:border-slate-700 dark:bg-slate-900"><h3 className="font-bold text-slate-950 dark:text-white">How this estimate was built</h3></div><dl className="divide-y divide-slate-200 text-sm dark:divide-slate-800"><div className="flex items-center justify-between gap-4 px-5 py-3"><dt>Daily gross salary ({money(values.gross)} ÷ {values.divisor})</dt><dd className="font-semibold">{money(result.dailyGross)}</dd></div><div className="flex items-center justify-between gap-4 px-5 py-3"><dt>Notice shortfall after leave offset</dt><dd className="font-semibold">{result.netNoticeDays} day{result.netNoticeDays === 1 ? "" : "s"}</dd></div><div className="flex items-center justify-between gap-4 px-5 py-3"><dt>Total credits</dt><dd className="font-semibold text-emerald-700 dark:text-emerald-300">{money(result.credits)}</dd></div><div className="flex items-center justify-between gap-4 px-5 py-3"><dt>Total deductions</dt><dd className="font-semibold text-rose-700 dark:text-rose-300">{money(result.deductions)}</dd></div></dl></div>
        <p className="mt-5 text-xs leading-5 text-slate-500">Estimate only. Your final settlement can change because of tax, PF, notice-policy wording, leave eligibility, asset recovery, advances, attendance cut-off dates, bonus rules, state law and employer policy. Ask HR for an itemised full-and-final statement before agreeing to a recovery.</p>
      </>}
    </div>
  );
}
