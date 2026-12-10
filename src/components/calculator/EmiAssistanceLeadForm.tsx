"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Snapshot = { loanAmount: number; annualInterestRate: number; tenureYears: number; estimatedEmi: number };
const cities = ["Delhi", "Mumbai", "Bengaluru", "Chennai", "Hyderabad", "Pune", "Kolkata", "Ahmedabad", "Jaipur", "Lucknow", "Noida", "Gurugram", "Jaunpur"];

export default function EmiAssistanceLeadForm({ open, onClose, snapshot }: { open: boolean; onClose: () => void; snapshot: Snapshot }) {
  const [name, setName] = useState(""); const [city, setCity] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState(""); const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false);
  const selectCurrentCity = useCallback(() => {
    setMessage("");
    if (!navigator.geolocation) { setMessage("Location is unavailable in this browser. Please type your city."); return; }
    setMessage("Requesting location permission…");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`, { headers: { "Accept-Language": "en" } });
        const data = await response.json(); const detected = data.address?.city || data.address?.town || data.address?.village || data.address?.county;
        if (!detected) throw new Error("No city"); setCity(String(detected)); setMessage("City selected. You can change it before submitting.");
      } catch { setMessage("We could not identify the city. Please enter it manually."); }
    }, () => setMessage("Location permission was not granted. Please enter your city manually."), { timeout: 10_000, maximumAge: 300_000 });
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(selectCurrentCity, 0);
    return () => window.clearTimeout(timer);
  }, [open, selectCurrentCity]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try { const response = await fetch("/api/emi-assistance-leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, city, phone, email, consent, ...snapshot }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not send your request."); setSent(true); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not send your request."); }
    finally { setBusy(false); }
  }

  if (!open) return null;

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="emi-assistance-title" className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:p-8"><button type="button" onClick={onClose} className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-2xl leading-none text-slate-600 shadow-sm hover:bg-slate-100 dark:bg-slate-800" aria-label="Close home-loan assistance form">×</button><div className="pr-10"><h2 id="emi-assistance-title" className="text-2xl font-bold text-slate-950 dark:text-white">Request home-loan assistance</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Share only your contact details. This request is not a loan approval or offer.</p></div>{sent ? <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-emerald-950"><h3 className="font-bold">Your request was received.</h3><p className="mt-2 text-sm">Our team can use the details you approved to contact you about this EMI estimate.</p><button type="button" onClick={onClose} className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white">Close</button></div> : <form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-sm font-semibold">Full name<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 w-full rounded-xl border p-3" autoComplete="name" /></label><label className="block text-sm font-semibold">City<div className="mt-1.5 flex gap-2"><input required list="emi-cities" value={city} onChange={(event) => setCity(event.target.value)} className="min-w-0 flex-1 rounded-xl border p-3" autoComplete="address-level2" /><button type="button" onClick={selectCurrentCity} className="shrink-0 rounded-xl border px-3 text-sm font-semibold hover:bg-slate-50">Use my location</button></div><datalist id="emi-cities">{cities.map((item) => <option key={item} value={item} />)}</datalist>{message && <span className="mt-1 block text-xs font-normal text-slate-500">{message}</span>}</label><div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold">Mobile number<input required value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="numeric" placeholder="9876543210" className="mt-1.5 w-full rounded-xl border p-3" autoComplete="tel" /></label><label className="block text-sm font-semibold">Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border p-3" autoComplete="email" /></label></div><div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600"><strong className="text-slate-800">Estimate included with your request:</strong> {Math.round(snapshot.loanAmount).toLocaleString("en-IN")} loan at {snapshot.annualInterestRate}% for {snapshot.tenureYears} years; estimated EMI ₹{Math.round(snapshot.estimatedEmi).toLocaleString("en-IN")}.</div><label className="flex gap-3 text-sm leading-5 text-slate-700"><input required checked={consent} onChange={(event) => setConsent(event.target.checked)} type="checkbox" className="mt-1 size-4" /><span>I agree that DevCalc may store these details and that its home-loan assistance team may contact me about this enquiry. I understand DevCalc is not a bank and this does not guarantee loan approval.</span></label><p className="text-xs leading-5 text-slate-500">We never request PAN, Aadhaar, OTPs, passwords, bank-account information, salary slips or credit reports through this form. Location is used only to prefill the city and GPS coordinates are not submitted.</p>{error && <p className="text-sm font-semibold text-red-600" role="alert">{error}</p>}<div className="flex flex-wrap items-center gap-3"><button disabled={busy} className="flex-1 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Submitting…" : "Request a call"}</button><button type="button" onClick={onClose} className="rounded-xl border px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50">Not now</button></div></form>}</section></div>;
}
