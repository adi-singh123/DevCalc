"use client";

import { useMemo, useState } from "react";

const BIGINT_ZERO = BigInt(0);
const BIGINT_ONE = BigInt(1);
const IPV6_MAX = (BIGINT_ONE << BigInt(128)) - BIGINT_ONE;

function parseIpv4(value: string): number | null {
  const parts = value.trim().split(".");
  if (parts.length !== 4) return null;
  const octets = parts.map((part) => (/^\d{1,3}$/.test(part) ? Number(part) : Number.NaN));
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) return null;
  return (((octets[0] << 24) >>> 0) + (octets[1] << 16) + (octets[2] << 8) + octets[3]) >>> 0;
}

function formatIpv4(value: number) {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
}

function binaryIpv4(value: number) {
  return [24, 16, 8, 0]
    .map((shift) => ((value >>> shift) & 255).toString(2).padStart(8, "0"))
    .join(".");
}

function reverseDnsIpv4(value: number) {
  return formatIpv4(value).split(".").reverse().join(".") + ".in-addr.arpa";
}

function ipv4MappedIpv6(value: number) {
  return `::ffff:${((value >>> 16) & 0xffff).toString(16)}:${(value & 0xffff).toString(16)}`;
}

function sixToFourPrefix(value: number) {
  return `2002:${((value >>> 16) & 0xffff).toString(16)}:${(value & 0xffff).toString(16)}::/48`;
}

function ipv4Class(address: number) {
  const first = address >>> 24;
  if (first <= 127) return "Class A (legacy)";
  if (first <= 191) return "Class B (legacy)";
  if (first <= 223) return "Class C (legacy)";
  if (first <= 239) return "Class D multicast";
  return "Class E reserved";
}

function ipv4Scope(address: number) {
  const first = address >>> 24;
  const second = (address >>> 16) & 255;
  if (first === 10 || (first === 172 && second >= 16 && second <= 31) || (first === 192 && second === 168)) return "RFC 1918 private address";
  if (first === 127) return "Loopback address";
  if (first === 169 && second === 254) return "Link-local address";
  return "Not one of the RFC 1918 private ranges";
}

function parseIpv6(value: string): bigint | null {
  const input = value.trim().toLowerCase();
  if (!input || input.includes(".")) return null;
  if ((input.match(/::/g) ?? []).length > 1) return null;

  const halves = input.split("::");
  const readGroups = (part: string) => (part ? part.split(":") : []);
  const left = readGroups(halves[0]);
  const right = halves.length === 2 ? readGroups(halves[1]) : [];
  const groups = [...left, ...right];
  if (groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) return null;
  if ((halves.length === 1 && groups.length !== 8) || groups.length > 8) return null;
  const expanded = halves.length === 2
    ? [...left, ...Array(8 - groups.length).fill("0"), ...right]
    : groups;
  return expanded.reduce((address, group) => (address << BigInt(16)) | BigInt(`0x${group}`), BIGINT_ZERO);
}

function formatIpv6(address: bigint) {
  const groups = Array.from({ length: 8 }, (_, index) =>
    ((address >> BigInt((7 - index) * 16)) & BigInt(0xffff)).toString(16),
  );
  let bestStart = -1;
  let bestLength = 0;
  for (let index = 0; index < groups.length;) {
    if (groups[index] !== "0") { index += 1; continue; }
    let end = index;
    while (end < groups.length && groups[end] === "0") end += 1;
    if (end - index > bestLength && end - index >= 2) {
      bestStart = index;
      bestLength = end - index;
    }
    index = end;
  }
  if (bestStart === -1) return groups.join(":");
  const before = groups.slice(0, bestStart).join(":");
  const after = groups.slice(bestStart + bestLength).join(":");
  return before && after ? `${before}::${after}` : before ? `${before}::` : after ? `::${after}` : "::";
}

function ipv6Scope(address: bigint) {
  if (address === BIGINT_ZERO) return "Unspecified address";
  if (address === BIGINT_ONE) return "Loopback address";
  if ((address >> BigInt(121)) === BigInt(0x7e)) return "Unique local address (fc00::/7)";
  if ((address >> BigInt(118)) === BigInt(0x3f)) return "Link-local unicast address (fe80::/10)";
  if ((address >> BigInt(120)) === BigInt(0xff)) return "Multicast address";
  if ((address >> BigInt(125)) === BIGINT_ONE) return "Global unicast address (2000::/3)";
  return "Special or reserved IPv6 address space";
}

function ResultGrid({ rows }: { rows: Array<{ label: string; value: string; emphasis?: boolean }> }) {
  return <div className="mt-6 grid gap-3 sm:grid-cols-2">
    {rows.map((row) => <div key={row.label} className={`rounded-xl border p-4 ${row.emphasis ? "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950"}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{row.label}</p>
      <p className="mt-2 break-all font-mono text-base font-semibold text-slate-900 dark:text-white sm:text-lg">{row.value}</p>
    </div>)}
  </div>;
}

export default function IpSubnetCalculator() {
  const [mode, setMode] = useState<"ipv4" | "ipv6">("ipv4");
  const [ipv4, setIpv4] = useState("192.168.1.50");
  const [ipv4Prefix, setIpv4Prefix] = useState("24");
  const [ipv6, setIpv6] = useState("2001:db8:85a3::8a2e:370:7334");
  const [ipv6Prefix, setIpv6Prefix] = useState("64");
  const [submitted, setSubmitted] = useState(false);

  const ipv4Result = useMemo(() => {
    if (!submitted || mode !== "ipv4") return null;
    const address = parseIpv4(ipv4);
    const prefix = Number(ipv4Prefix);
    if (address === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (address & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = 2 ** (32 - prefix);
    const usable = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, total - 2);
    const firstHost = prefix >= 31 ? network : (network + 1) >>> 0;
    const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
    return { address, prefix, mask, network, broadcast, total, usable, firstHost, lastHost };
  }, [ipv4, ipv4Prefix, mode, submitted]);

  const ipv6Result = useMemo(() => {
    if (!submitted || mode !== "ipv6") return null;
    const address = parseIpv6(ipv6);
    const prefix = Number(ipv6Prefix);
    if (address === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 128) return null;
    const mask = prefix === 0 ? BIGINT_ZERO : (IPV6_MAX << BigInt(128 - prefix)) & IPV6_MAX;
    const network = address & mask;
    return { address, prefix, network, last: network | (IPV6_MAX ^ mask) };
  }, [ipv6, ipv6Prefix, mode, submitted]);

  const reset = () => {
    setSubmitted(false);
    if (mode === "ipv4") { setIpv4("192.168.1.50"); setIpv4Prefix("24"); }
    else { setIpv6("2001:db8:85a3::8a2e:370:7334"); setIpv6Prefix("64"); }
  };

  const invalid = submitted && ((mode === "ipv4" && !ipv4Result) || (mode === "ipv6" && !ipv6Result));

  return <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
    <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 dark:border-slate-700">
      {(["ipv4", "ipv6"] as const).map((tab) => <button key={tab} type="button" onClick={() => { setMode(tab); setSubmitted(false); }} className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${mode === tab ? "bg-[#1f3a5c] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`}>{tab === "ipv4" ? "IPv4 subnet" : "IPv6 prefix"}</button>)}
    </div>

    {mode === "ipv4" ? <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">IPv4 address
        <input value={ipv4} onChange={(event) => setIpv4(event.target.value)} inputMode="decimal" placeholder="192.168.1.50" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-mono text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
      </label>
      <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">CIDR prefix length
        <select value={ipv4Prefix} onChange={(event) => setIpv4Prefix(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-mono text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
          {Array.from({ length: 33 }, (_, prefix) => <option key={prefix} value={prefix}>/{prefix} · {formatIpv4(prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0)}</option>)}
        </select>
      </label>
    </div> : <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">IPv6 address
        <input value={ipv6} onChange={(event) => setIpv6(event.target.value)} placeholder="2001:db8:85a3::8a2e:370:7334" className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-mono text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
      </label>
      <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">Prefix length
        <select value={ipv6Prefix} onChange={(event) => setIpv6Prefix(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-mono text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
          {Array.from({ length: 129 }, (_, prefix) => <option key={prefix} value={prefix}>/{prefix}</option>)}
        </select>
      </label>
    </div>}

    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <button type="button" onClick={() => setSubmitted(true)} className="rounded-xl bg-[#1f3a5c] px-6 py-3 font-semibold text-white transition hover:bg-[#162a43]">Calculate subnet</button>
      <button type="button" onClick={reset} className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Reset</button>
    </div>

    {invalid && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">Enter a valid {mode === "ipv4" ? "IPv4 address such as 192.168.1.50" : "IPv6 address such as 2001:db8:85a3::8a2e:370:7334"} and a valid prefix length.</p>}

    {ipv4Result && <div className="mt-8 border-t border-slate-200 pt-7 dark:border-slate-700"><h2 className="font-serif text-2xl font-semibold text-[#26364a] dark:text-white">IPv4 subnet results</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">The network and broadcast addresses are calculated from the address and /{ipv4Result.prefix} prefix. A /31 is shown with two usable point-to-point endpoints; a /32 represents one address.</p><ResultGrid rows={[
      { label: "CIDR block", value: `${formatIpv4(ipv4Result.network)}/${ipv4Result.prefix}`, emphasis: true },
      { label: "Subnet mask", value: formatIpv4(ipv4Result.mask) },
      { label: "Wildcard mask", value: formatIpv4((~ipv4Result.mask) >>> 0) },
      { label: "Binary subnet mask", value: binaryIpv4(ipv4Result.mask) },
      { label: "Network address", value: formatIpv4(ipv4Result.network) },
      { label: "Broadcast address", value: formatIpv4(ipv4Result.broadcast) },
      { label: "Usable host range", value: `${formatIpv4(ipv4Result.firstHost)} – ${formatIpv4(ipv4Result.lastHost)}` },
      { label: "Usable addresses", value: ipv4Result.usable.toLocaleString() },
      { label: "Total addresses", value: ipv4Result.total.toLocaleString() },
      { label: "Block size", value: `${ipv4Result.total.toLocaleString()} addresses` },
      { label: "Legacy class", value: ipv4Class(ipv4Result.address) },
      { label: "Address scope", value: ipv4Scope(ipv4Result.address) },
      { label: "Binary IP address", value: binaryIpv4(ipv4Result.address) },
      { label: "Integer IP address", value: ipv4Result.address.toString() },
      { label: "Hex IP address", value: `0x${ipv4Result.address.toString(16).padStart(8, "0")}` },
      { label: "Reverse DNS name", value: reverseDnsIpv4(ipv4Result.address) },
      { label: "IPv4-mapped IPv6", value: ipv4MappedIpv6(ipv4Result.address) },
      { label: "6to4 prefix", value: sixToFourPrefix(ipv4Result.address) },
    ]} /></div>}

    {ipv6Result && <div className="mt-8 border-t border-slate-200 pt-7 dark:border-slate-700"><h2 className="font-serif text-2xl font-semibold text-[#26364a] dark:text-white">IPv6 prefix results</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">IPv6 does not use a broadcast address. The range shows the first and last values covered by the entered prefix; individual interface addressing and subnet allocation are separate design decisions.</p><ResultGrid rows={[
      { label: "CIDR prefix", value: `${formatIpv6(ipv6Result.network)}/${ipv6Result.prefix}`, emphasis: true },
      { label: "Network prefix", value: formatIpv6(ipv6Result.network) },
      { label: "Last address in prefix", value: formatIpv6(ipv6Result.last) },
      { label: "Addresses in prefix", value: `2^${128 - ipv6Result.prefix}` },
      { label: "Address type", value: ipv6Scope(ipv6Result.address) },
      { label: "Entered canonical form", value: formatIpv6(ipv6Result.address) },
    ]} /></div>}
  </section>;
}
