"use client";

import { useMemo, useState } from "react";
import ComparisonCalculatorLayout from "@/src/components/comparisons/ComparisonCalculatorLayout";

type Score = { value: number; label: string; note: string };

function nameScore(firstName: string, secondName: string, mode: "love" | "crush"): Score | null {
  const clean = (value: string) => value.toLowerCase().replace(/[^a-z]/g, "");
  const first = clean(firstName);
  const second = clean(secondName);
  if (first.length < 2 || second.length < 2) return null;

  const key = `${[first, second].sort().join("|")}|${mode}`;
  let hash = 7;
  for (const character of key) hash = (hash * 31 + character.charCodeAt(0)) % 1000003;
  const value = 35 + (hash % 64);

  if (value >= 82) return { value, label: "High fun score", note: "A playful name-pattern result. Real connection comes from trust, consent and communication." };
  if (value >= 62) return { value, label: "Good fun score", note: "A light result to share with friends—not evidence of how either person feels." };
  return { value, label: "Just-for-fun score", note: "Names cannot predict a relationship. Use it as a game, not a decision." };
}

function ScorePanel({ score, title }: { score: Score | null; title: string }) {
  if (!score) return null;
  return <div className="mt-5 rounded-xl border border-white/15 bg-white/10 p-4 text-white"><p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-100">{title}</p><p className="mt-1 text-3xl font-bold">{score.value}%</p><p className="mt-1 font-semibold">{score.label}</p><p className="mt-2 text-xs leading-5 text-blue-100">{score.note}</p></div>;
}

export default function LoveVsCrushCalculator() {
  const [yourName, setYourName] = useState("");
  const [loveName, setLoveName] = useState("");
  const [crushName, setCrushName] = useState("");
  const [compared, setCompared] = useState(false);

  const scores = useMemo(() => ({ love: compared ? nameScore(yourName, loveName, "love") : null, crush: compared ? nameScore(yourName, crushName, "crush") : null }), [compared, crushName, loveName, yourName]);
  const valid = scores.love !== null && scores.crush !== null;
  const resultHeading = scores.love && scores.crush ? scores.love.value === scores.crush.value ? "Both name games gave the same score" : scores.love.value > scores.crush.value ? "The Love Calculator score is higher" : "The Crush Calculator score is higher" : "";
  const inputClass = "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-[#1f3a5c] focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-950 dark:text-white";
  const input = (label: string, value: string, onChange: (value: string) => void, placeholder: string) => <label className="text-sm font-semibold text-slate-700 dark:text-slate-100">{label}<input className={inputClass} value={value} maxLength={40} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>;

  return <section className="rounded-3xl border border-stone-200 bg-[#faf7f0] p-4 shadow-sm dark:border-slate-700 dark:bg-slate-950 sm:p-7">
    <ComparisonCalculatorLayout
      left={{ title: "Love Calculator", badge: "Name game", tone: "sky", children: <><div className="mt-5 grid gap-4">{input("Your name", yourName, setYourName, "Enter your name")}{input("Their name", loveName, setLoveName, "Enter a name")}</div><p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">This side gives a playful compatibility-style score from two name spellings.</p></> }}
      right={{ title: "Crush Calculator", badge: "Name game", tone: "emerald", children: <><div className="mt-5 grid gap-4">{input("Your name", yourName, setYourName, "Enter your name")}{input("Crush name", crushName, setCrushName, "Enter a name")}</div><p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">This side uses a separate playful name pattern. It cannot tell you how someone feels.</p></> }}
    />
    <div className="mt-6 text-center"><button type="button" onClick={() => setCompared(true)} className="cursor-pointer rounded-xl bg-[#172a45] px-7 py-3 font-bold text-white shadow-sm transition hover:bg-[#102139]">Compare Love and Crush</button></div>
    {compared && <div className="mt-6 rounded-2xl bg-[#172a45] p-5 text-white sm:p-6">{valid ? <><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Your just-for-fun comparison</p><p className="mt-3 text-2xl font-bold">{resultHeading}</p><p className="mt-3 text-sm leading-6 text-blue-100">These are deterministic entertainment results based only on the names typed here. They do not measure feelings, chemistry or relationship potential.</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><ScorePanel title="Love Calculator" score={scores.love} /><ScorePanel title="Crush Calculator" score={scores.crush} /></div></> : <><p className="text-xl font-bold">Add both names on each side to compare</p><p className="mt-2 text-sm text-blue-100">Please use at least two letters for your name, their name and your crush name.</p></>}</div>}
  </section>;
}
