"use client";

import { useMemo, useState } from "react";
import ResultsSection from "../ResultsSection";

const units = [
  { value: "milliseconds", label: "milliseconds", factor: 0.001 },
  { value: "seconds", label: "seconds", factor: 1 },
  { value: "minutes", label: "minutes", factor: 60 },
  { value: "hours", label: "hours", factor: 3_600 },
  { value: "days", label: "days", factor: 86_400 },
  { value: "weeks", label: "weeks", factor: 604_800 },
] as const;

type Unit = (typeof units)[number]["value"];

const labelClass = "mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-100";

function factorFor(unit: Unit) {
  return units.find((item) => item.value === unit)?.factor ?? 1;
}

function displayDuration(totalSeconds: number) {
  if (totalSeconds < 60) return `${Number(totalSeconds.toFixed(2))} second${totalSeconds === 1 ? "" : "s"}`;
  if (totalSeconds < 3_600) return `${Number((totalSeconds / 60).toFixed(2))} minute${totalSeconds / 60 === 1 ? "" : "s"}`;
  if (totalSeconds < 86_400) return `${Number((totalSeconds / 3_600).toFixed(2))} hour${totalSeconds / 3_600 === 1 ? "" : "s"}`;
  return `${Number((totalSeconds / 86_400).toFixed(2))} day${totalSeconds / 86_400 === 1 ? "" : "s"}`;
}

export default function TimePercentageCalculator() {
  const [firstDuration, setFirstDuration] = useState("1");
  const [firstUnit, setFirstUnit] = useState<Unit>("hours");
  const [secondDuration, setSecondDuration] = useState("8");
  const [secondUnit, setSecondUnit] = useState<Unit>("hours");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const result = useMemo(() => {
    if (!submitted) return null;
    const first = Number(firstDuration);
    const second = Number(secondDuration);
    if (!Number.isFinite(first) || !Number.isFinite(second) || first < 0 || second <= 0) return null;

    const firstSeconds = first * factorFor(firstUnit);
    const secondSeconds = second * factorFor(secondUnit);
    const percentage = (firstSeconds / secondSeconds) * 100;
    const remainingSeconds = secondSeconds - firstSeconds;
    return { first, second, firstSeconds, secondSeconds, percentage, remainingSeconds };
  }, [firstDuration, firstUnit, secondDuration, secondUnit, submitted]);

  function calculate() {
    const first = Number(firstDuration);
    const second = Number(secondDuration);
    if (!Number.isFinite(first) || !Number.isFinite(second) || first < 0 || second <= 0) {
      setError("Enter a first duration of zero or more and a second duration greater than zero.");
      setSubmitted(false);
      return;
    }
    setError("");
    setSubmitted(true);
  }

  function reset() {
    setFirstDuration("1"); setFirstUnit("hours"); setSecondDuration("8"); setSecondUnit("hours"); setSubmitted(false); setError("");
  }

  const resultItems = result ? [
    { label: "Percentage result", value: `${result.percentage.toLocaleString("en-IN", { maximumFractionDigits: 2 })}%`, highlight: true },
    { label: "First duration", value: displayDuration(result.firstSeconds) },
    { label: "Second duration", value: displayDuration(result.secondSeconds) },
    { label: result.remainingSeconds >= 0 ? "Time remaining" : "Amount over the second duration", value: displayDuration(Math.abs(result.remainingSeconds)) },
  ] : [];

  return (
    <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-7">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Calculate a percentage of time</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Find what percentage one time duration is of another. You can compare different units, such as minutes with hours or days with weeks.</p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>First time duration</label>
          <div className="flex overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900"><input className="min-w-0 flex-1 bg-transparent p-3 text-slate-900 outline-none dark:text-white" type="number" min="0" step="any" inputMode="decimal" value={firstDuration} onChange={(event) => { setFirstDuration(event.target.value); setSubmitted(false); }} aria-label="First time duration" /><select className="w-32 border-l border-slate-200 bg-transparent px-2 text-sm font-semibold text-blue-700 outline-none dark:border-slate-700 dark:text-blue-300" value={firstUnit} onChange={(event) => { setFirstUnit(event.target.value as Unit); setSubmitted(false); }} aria-label="First duration unit">{units.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select></div>
        </div>
        <div>
          <label className={labelClass}>Second time duration</label>
          <div className="flex overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900"><input className="min-w-0 flex-1 bg-transparent p-3 text-slate-900 outline-none dark:text-white" type="number" min="0.000001" step="any" inputMode="decimal" value={secondDuration} onChange={(event) => { setSecondDuration(event.target.value); setSubmitted(false); }} aria-label="Second time duration" /><select className="w-32 border-l border-slate-200 bg-transparent px-2 text-sm font-semibold text-blue-700 outline-none dark:border-slate-700 dark:text-blue-300" value={secondUnit} onChange={(event) => { setSecondUnit(event.target.value as Unit); setSubmitted(false); }} aria-label="Second duration unit">{units.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select></div>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={calculate} className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800">Calculate percentage</button><button type="button" onClick={reset} className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900">Reset</button></div>

      {result && <>
        <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-5 dark:border-blue-900/50 dark:bg-blue-950/30"><h3 className="text-lg font-bold text-slate-950 dark:text-white">Time percentage result</h3><p className="mt-2 text-3xl font-bold text-blue-700 dark:text-blue-300">{result.percentage.toLocaleString("en-IN", { maximumFractionDigits: 2 })}%</p><p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{displayDuration(result.firstSeconds)} is <strong>{result.percentage.toLocaleString("en-IN", { maximumFractionDigits: 2 })}%</strong> of {displayDuration(result.secondSeconds)}.</p></div>
        <ResultsSection title="Time percentage breakdown" results={resultItems} calculatorName="Time Percentage Calculator" />
        <p className="mt-5 text-xs leading-5 text-slate-500">Formula: first duration ÷ second duration × 100. The calculator converts both values to seconds before dividing, so mixed units remain accurate.</p>
      </>}
    </div>
  );
}
