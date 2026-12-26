import { Resolver } from "node:dns/promises";
import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const input = request.nextUrl.searchParams.get("domain")?.trim() || "";
  let hostname: string;
  try {
    const url = new URL(input.includes("://") ? input : `https://${input}`);
    hostname = url.hostname.toLowerCase().replace(/\.$/, "");
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || isIP(hostname) || hostname.length > 253 || !hostname.includes(".") || !hostname.split(".").every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) throw new Error();
  } catch {
    return NextResponse.json({ error: "Enter a valid public domain or website URL." }, { status: 400 });
  }
  const resolver = new Resolver({ timeout: 3000, tries: 1 });
  const results = await Promise.allSettled([resolver.resolve4(hostname), resolver.resolve6(hostname), resolver.resolveCname(hostname), resolver.resolveMx(hostname)]);
  const unavailable = results.every(result => result.status === "rejected" && !["ENODATA", "ENOTFOUND"].includes((result.reason as NodeJS.ErrnoException).code || ""));
  if (unavailable) return NextResponse.json({ error: "DNS lookup is temporarily unavailable. Please try again." }, { status: 503 });
  const values = results.map(result => result.status === "fulfilled" ? result.value : []);
  return NextResponse.json({ hostname, a: values[0], aaaa: values[1], cname: values[2], mx: values[3] }, { headers: { "Cache-Control": "public, max-age=60" } });
}
