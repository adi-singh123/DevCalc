import { createClient } from "@libsql/client";
import { NextRequest, NextResponse } from "next/server";

type CachedRule = { destination: string; expiresAt: number };
const rules = new Map<string, CachedRule>();
const MISS_TTL_MS = 60_000;
const HIT_TTL_MS = 300_000;

function normalisePath(pathname: string) {
  const path = pathname.replace(/\/{2,}/g, "/").replace(/\/$/, "") || "/";
  return path.length <= 500 ? path : "/";
}

async function findRedirect(pathname: string) {
  const source = normalisePath(pathname);
  const cached = rules.get(source);
  if (cached && cached.expiresAt > Date.now()) return cached.destination || null;
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (!url || !authToken) return null;
  try {
    const client = createClient({ url, authToken });
    const result = await client.execute({ sql: "SELECT destination_path FROM redirect_rules WHERE source_path = ? LIMIT 1", args: [source] });
    client.close();
    const destination = typeof result.rows[0]?.destination_path === "string" ? result.rows[0].destination_path : "";
    rules.set(source, { destination, expiresAt: Date.now() + (destination ? HIT_TTL_MS : MISS_TTL_MS) });
    return destination || null;
  } catch {
    // Redirect lookup must never make the website unavailable.
    return null;
  }
}

export async function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  const source = normalisePath(request.nextUrl.pathname);
  const destination = await findRedirect(source);
  if (!destination || destination === source) return NextResponse.next();
  const target = request.nextUrl.clone();
  target.pathname = destination;
  // A true permanent redirect for legacy/broken URLs. Query parameters remain intact.
  return NextResponse.redirect(target, 301);
}

export const config = { matcher: ["/((?!api|_next|favicon.ico|robots.txt|sitemap.xml|ads.txt|sw.js).*)"] };
