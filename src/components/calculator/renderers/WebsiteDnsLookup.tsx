"use client";
import { useState, type FormEvent } from "react";

type Result = { hostname: string; a: string[]; aaaa: string[]; cname: string[]; mx: { priority: number; exchange: string }[] };
export default function WebsiteDnsLookup() {
  const [domain, setDomain] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch(`/api/dns-lookup?domain=${encodeURIComponent(domain)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Lookup failed. Please try again.");
      setResult(data);
    } catch (e) { setError(e instanceof Error ? e.message : "Lookup failed. Please try again."); }
    finally { setLoading(false); }
  }
  return <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-6"><form onSubmit={submit} className="space-y-4"><label htmlFor="dns-domain" className="block font-semibold text-slate-800 dark:text-white">Website URL or domain</label><input id="dns-domain" value={domain} onChange={e => setDomain(e.target.value)} required placeholder="example.com" className="w-full rounded-lg border border-slate-300 bg-transparent p-3 text-slate-900 dark:border-slate-600 dark:text-white"/><button disabled={loading} className="cursor-pointer rounded-lg bg-[#1f3a5c] px-6 py-3 font-semibold text-white disabled:opacity-60">{loading ? "Looking up DNS…" : "Find IP and DNS records"}</button></form>{error && <p role="alert" className="mt-4 text-red-700 dark:text-red-300">{error}</p>}{result && <div aria-live="polite" className="mt-6"><h2 className="text-xl font-bold dark:text-white">DNS results for {result.hostname}</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Records reflect the resolver used by this server and can differ by location or change over time.</p><dl className="mt-4 space-y-4">{([["A (IPv4)", result.a], ["AAAA (IPv6)", result.aaaa], ["CNAME", result.cname], ["MX (mail servers)", result.mx.map(item => `${item.exchange} (priority ${item.priority})`)]] as [string, string[]][]).map(([label, entries]) => <div key={label} className="rounded-lg bg-slate-100 p-4 dark:bg-slate-800"><dt className="font-bold dark:text-white">{label}</dt><dd className="mt-1 break-all text-slate-700 dark:text-slate-200">{entries.length ? entries.join(", ") : "No record found"}</dd></div>)}</dl></div>}</div>;
}
