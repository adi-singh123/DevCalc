import "server-only";

import { getTursoClient } from "@/src/lib/db/turso";

export type PageRatingSummary = { average: number | null; count: number };

export async function getPageRatingSummary(pagePath: string): Promise<PageRatingSummary> {
  try {
    const result = await getTursoClient().execute({ sql: "SELECT AVG(rating) AS average_rating, COUNT(*) AS rating_count FROM page_ratings WHERE page_path = ?", args: [pagePath] });
    const row = result.rows[0] as Record<string, unknown> | undefined;
    const count = Number(row?.rating_count ?? 0);
    const rawAverage = Number(row?.average_rating ?? 0);
    return { count: Number.isFinite(count) ? count : 0, average: count && Number.isFinite(rawAverage) ? Math.round(rawAverage * 10) / 10 : null };
  } catch (error) {
    // Keep pages buildable until the tracked migration reaches production.
    console.error("Could not load page rating summary", error);
    return { average: null, count: 0 };
  }
}
