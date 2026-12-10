import { NextRequest, NextResponse } from "next/server";
import { getTursoClient } from "@/src/lib/db/turso";

export const runtime = "nodejs";

const lastRequestByIp = new Map<string, number>();
const COOLDOWN_MS = 60_000;

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maxLength) : "";
}

function requestHasSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try { const url = new URL(origin); return url.host.toLowerCase() === host.toLowerCase() && (url.protocol === "https:" || url.hostname === "localhost"); }
  catch { return false; }
}

export async function POST(request: NextRequest) {
  if (!requestHasSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const previous = lastRequestByIp.get(ip) ?? 0;
  if (Date.now() - previous < COOLDOWN_MS) return NextResponse.json({ error: "Please wait one minute before submitting another request." }, { status: 429 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const name = text(body.name, 100);
  const city = text(body.city, 80);
  const email = text(body.email, 254).toLowerCase();
  const phone = text(body.phone, 20).replace(/[\s()-]/g, "").replace(/^\+91/, "");
  const loanAmount = Number(body.loanAmount);
  const annualInterestRate = Number(body.annualInterestRate);
  const tenureYears = Number(body.tenureYears);
  const estimatedEmi = Number(body.estimatedEmi);

  if (!name || !city || !email || !phone || body.consent !== true) return NextResponse.json({ error: "Complete every field and give permission to be contacted." }, { status: 400 });
  if (!/^[A-Za-z][A-Za-z .'-]{1,99}$/.test(name)) return NextResponse.json({ error: "Enter a valid name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
  if (!Number.isFinite(loanAmount) || loanAmount < 50_000 || loanAmount > 100_000_000 || !Number.isFinite(annualInterestRate) || annualInterestRate <= 0 || annualInterestRate > 30 || !Number.isInteger(tenureYears) || tenureYears < 1 || tenureYears > 40 || !Number.isFinite(estimatedEmi) || estimatedEmi <= 0) return NextResponse.json({ error: "Your EMI details are invalid. Calculate again and try once more." }, { status: 400 });

  await getTursoClient().execute({ sql: "INSERT INTO emi_assistance_leads (name, city, phone, email, loan_amount, annual_interest_rate, tenure_years, estimated_emi) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", args: [name, city, phone, email, loanAmount, annualInterestRate, tenureYears, estimatedEmi] });
  lastRequestByIp.set(ip, Date.now());
  return NextResponse.json({ ok: true });
}
