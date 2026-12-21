"use client";

import { useMemo, useState } from "react";
import ResultsSection from "../ResultsSection";

const YEAR = 2027;

// These are the three fixed national holidays observed across India. State,
// religious and employer holidays differ, so they are deliberately entered by
// the visitor rather than guessed by the calculator.
const INDIA_NATIONAL_HOLIDAYS = [
  { date: "2027-01-26", label: "Republic Day" },
  { date: "2027-08-15", label: "Independence Day" },
  { date: "2027-10-02", label: "Gandhi Jayanti" },
] as const;

function dateFromInput(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

function parseCustomHolidayDates(value: string) {
  const dates = new Set<string>();
  const invalid: string[] = [];
  value.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean).forEach((item) => {
    const date = dateFromInput(item);
    if (!date || date.getUTCFullYear() !== YEAR) invalid.push(item);
    else dates.add(item);
  });
  return { dates, invalid };
}

export default function WorkingDays2027Calculator() {
  const [startDate, setStartDate] = useState("2027-01-01");
  const [endDate, setEndDate] = useState("2027-12-31");
  const [includeNationalHolidays, setIncludeNationalHolidays] = useState(true);
  const [customHolidays, setCustomHolidays] = useState("");
  const [leaveBalance, setLeaveBalance] = useState("");
  const [submitted, setSubmitted] = useState(true);
  const [error, setError] = useState("");

  const calculation = useMemo(() => {
    if (!submitted) return null;
    const start = dateFromInput(startDate);
    const end = dateFromInput(endDate);
    if (!start || !end || end < start) return null;

    const { dates: customDates, invalid } = parseCustomHolidayDates(customHolidays);
    const excludedHolidays = new Set(customDates);
    if (includeNationalHolidays) INDIA_NATIONAL_HOLIDAYS.forEach((holiday) => excludedHolidays.add(holiday.date));

    let totalDays = 0;
    let weekdays = 0;
    let weekendDays = 0;
    let publicHolidayWeekdays = 0;
    const matchedHolidays: string[] = [];
    const cursor = new Date(start);

    while (cursor <= end) {
      totalDays += 1;
      const iso = cursor.toISOString().slice(0, 10);
      const day = cursor.getUTCDay();
      const isWeekend = day === 0 || day === 6;
      if (isWeekend) {
        weekendDays += 1;
      } else {
        weekdays += 1;
        if (excludedHolidays.has(iso)) {
          publicHolidayWeekdays += 1;
          const national = INDIA_NATIONAL_HOLIDAYS.find((holiday) => holiday.date === iso);
          matchedHolidays.push(national ? `${national.label} (${formatDate(cursor)})` : formatDate(cursor));
        }
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    const workingDays = weekdays - publicHolidayWeekdays;
    const allowance = leaveBalance.trim() === "" ? null : Number(leaveBalance);
    return { totalDays, weekdays, weekendDays, publicHolidayWeekdays, workingDays, allowance, remainingLeave: allowance === null || !Number.isFinite(allowance) ? null : allowance - workingDays, invalid, matchedHolidays };
  }, [customHolidays, endDate, includeNationalHolidays, leaveBalance, startDate, submitted]);

  function calculate() {
    const start = dateFromInput(startDate);
    const end = dateFromInput(endDate);
    if (!start || !end) {
      setError("Select a valid start date and end date in 2027.");
      return;
    }
    if (start.getUTCFullYear() !== YEAR || end.getUTCFullYear() !== YEAR) {
      setError("This calculator is for dates in 2027. Choose dates from 1 January to 31 December 2027.");
      return;
    }
    if (end < start) {
      setError("The end date must be on or after the start date.");
      return;
    }
    if (leaveBalance.trim() && (!Number.isFinite(Number(leaveBalance)) || Number(leaveBalance) < 0)) {
      setError("Enter a leave balance of zero or more days, or leave it blank.");
      return;
    }
    setError("");
    setSubmitted(true);
  }

  function reset() {
    setStartDate("2027-01-01"); setEndDate("2027-12-31"); setIncludeNationalHolidays(true);
    setCustomHolidays(""); setLeaveBalance(""); setError(""); setSubmitted(true);
  }

  const resultItems = calculation ? [
    { label: "Working days in the range", value: calculation.workingDays.toLocaleString("en-IN"), highlight: true },
    { label: "Weekdays (Monday–Friday)", value: calculation.weekdays.toLocaleString("en-IN") },
    { label: "Weekend days excluded", value: calculation.weekendDays.toLocaleString("en-IN") },
    { label: "Weekday public holidays excluded", value: calculation.publicHolidayWeekdays.toLocaleString("en-IN") },
    { label: "Calendar days", value: calculation.totalDays.toLocaleString("en-IN") },
    ...(calculation.remainingLeave === null ? [] : [{ label: calculation.remainingLeave >= 0 ? "Leave balance after this period" : "Extra leave needed", value: `${Math.abs(calculation.remainingLeave).toLocaleString("en-IN")} day${Math.abs(calculation.remainingLeave) === 1 ? "" : "s"}` }]),
  ] : [];

  return (
    <div className="calculator-panel mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-7">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Calculate working days in 2027</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Count weekdays between two 2027 dates, remove weekends and the holidays that apply to you, then estimate the leave needed for the period.</p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Start date<input type="date" min="2027-01-01" max="2027-12-31" value={startDate} onChange={(event) => { setStartDate(event.target.value); setSubmitted(false); }} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" /></label>
        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">End date<input type="date" min="2027-01-01" max="2027-12-31" value={endDate} onChange={(event) => { setEndDate(event.target.value); setSubmitted(false); }} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" /></label>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <label className="flex cursor-pointer items-start gap-3 text-sm font-medium text-slate-800 dark:text-slate-100"><input type="checkbox" checked={includeNationalHolidays} onChange={(event) => { setIncludeNationalHolidays(event.target.checked); setSubmitted(false); }} className="mt-1 h-4 w-4 accent-blue-700" /><span>Exclude India&apos;s fixed national holidays in 2027 <span className="block pt-1 text-xs font-normal leading-5 text-slate-600 dark:text-slate-300">Republic Day, Independence Day and Gandhi Jayanti. A holiday that falls on Saturday or Sunday does not reduce the weekday count twice.</span></span></label>
        <label className="mt-4 block text-sm font-semibold text-slate-800 dark:text-slate-100">Other public, state or company holidays <span className="font-normal text-slate-500">(optional)</span><textarea value={customHolidays} onChange={(event) => { setCustomHolidays(event.target.value); setSubmitted(false); }} placeholder={"2027-03-29\n2027-11-04"} rows={3} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /><span className="mt-1 block text-xs font-normal text-slate-500">Add one date per line in YYYY-MM-DD format. Only 2027 dates are counted.</span></label>
      </div>

      <label className="mt-5 block text-sm font-semibold text-slate-800 dark:text-slate-100">Available annual leave days <span className="font-normal text-slate-500">(optional)</span><input type="number" min="0" step="1" inputMode="numeric" value={leaveBalance} onChange={(event) => { setLeaveBalance(event.target.value); setSubmitted(false); }} placeholder="For example, 24" className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" /></label>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200">{error}</p>}
      {calculation && calculation.invalid.length > 0 && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">Ignored invalid holiday date{calculation.invalid.length === 1 ? "" : "s"}: {calculation.invalid.join(", ")}. Use YYYY-MM-DD dates in 2027.</p>}

      <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={calculate} className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800">Calculate working days</button><button type="button" onClick={reset} className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900">Reset</button></div>

      {calculation && <>
        <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-5 dark:border-blue-900/50 dark:bg-blue-950/30"><h3 className="text-lg font-bold text-slate-950 dark:text-white">Your 2027 workday estimate</h3><p className="mt-2 text-3xl font-bold text-blue-700 dark:text-blue-300">{calculation.workingDays.toLocaleString("en-IN")} working days</p><p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">Taking the whole selected period off would normally use <strong>{calculation.workingDays} leave day{calculation.workingDays === 1 ? "" : "s"}</strong>, after weekends and selected holidays are excluded.</p>{calculation.matchedHolidays.length > 0 && <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">Weekday holidays counted: {calculation.matchedHolidays.join(", ")}.</p>}</div>
        <ResultsSection title="2027 working days breakdown" results={resultItems} calculatorName="2027 Working Days Calculator" />
      </>}
    </div>
  );
}
