import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { getTursoClient } from "@/src/lib/db/turso";
import { getPageRatingSummary } from "@/src/lib/pages/ratings";

export const runtime = "nodejs";

const COOKIE_NAME = "devcalc_rating_visitor";
const recentRequests = new Map<string, number>();
const COOLDOWN_MS = 8_000;
const validPath = /^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

function hasSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin"); const host = request.headers.get("host");
  if (!origin || !host) return false;
  try { const url = new URL(origin); return url.host.toLowerCase() === host.toLowerCase() && (url.protocol === "https:" || url.hostname === "localhost"); } catch { return false; }
}
function visitorHash(value: string) { return createHash("sha256").update(`${process.env.RATING_COOKIE_SECRET ?? "devcalc-page-rating-v1"}:${value}`).digest("hex"); }
function readPath(value: unknown) { return typeof value === "string" && validPath.test(value) ? value : ""; }

export async function GET(request: NextRequest) {
  const path = readPath(request.nextUrl.searchParams.get("path"));
  if (!path) return NextResponse.json({ error: "Invalid page." }, { status: 400 });
  return NextResponse.json(
    { summary: await getPageRatingSummary(path) },
    // Rating totals need to reflect a new vote immediately. Do not let the
    // CDN serve a five-minute-old count to the next visitor.
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (Date.now() - (recentRequests.get(ip) ?? 0) < COOLDOWN_MS) return NextResponse.json({ error: "Please wait a few seconds before saving another rating." }, { status: 429 });
  const body = await request.json().catch(() => null) as { path?: unknown; rating?: unknown } | null;
  const path = readPath(body?.path); const rating = Number(body?.rating);
  if (!path || !Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: "Choose a rating from 1 to 5." }, { status: 400 });
  const cookie = request.cookies.get(COOKIE_NAME)?.value;
  const visitorId = cookie && /^[a-f0-9]{48}$/.test(cookie) ? cookie : randomBytes(24).toString("hex");
  await getTursoClient().execute({ sql: "INSERT INTO page_ratings (page_path, visitor_hash, rating) VALUES (?, ?, ?) ON CONFLICT(page_path, visitor_hash) DO UPDATE SET rating = excluded.rating, updated_at = CURRENT_TIMESTAMP", args: [path, visitorHash(visitorId), rating] });
  recentRequests.set(ip, Date.now());
  const response = NextResponse.json({ ok: true, summary: await getPageRatingSummary(path), rating });
  response.cookies.set(COOKIE_NAME, visitorId, { httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return response;
}
