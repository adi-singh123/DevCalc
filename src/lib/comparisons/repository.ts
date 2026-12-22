import "server-only";

import { unstable_cache } from "next/cache";
import { getTursoClient } from "@/src/lib/db/turso";

export type ComparisonRow = { criterion: string; left: string; right: string };
export type ComparisonFaq = { question: string; answer: string };
export type ComparisonStep = { step: number; title: string; description: string };

export type ComparisonPage = {
  slug: string;
  name: string;
  description: string;
  comparisonType: string;
  leftLabel: string;
  rightLabel: string;
  seo: { title: string; description: string; keywords: string[] };
  rows: ComparisonRow[];
  steps: ComparisonStep[];
  contentHtml: string;
  faqs: ComparisonFaq[];
  relatedCalculatorSlugs: string[];
  updatedAt: string;
};

type Row = Record<string, unknown>;

function parse<T>(value: unknown, column: string): T {
  if (typeof value !== "string") throw new Error(`Invalid comparison ${column}.`);
  return JSON.parse(value) as T;
}

function toComparison(row: Row): ComparisonPage {
  const text = (key: string) => {
    const value = row[key];
    if (typeof value !== "string" || !value.trim()) throw new Error(`Invalid comparison ${key}.`);
    return value;
  };
  return {
    slug: text("slug"), name: text("name"), description: text("description"), comparisonType: text("comparison_type"),
    leftLabel: text("left_label"), rightLabel: text("right_label"),
    seo: { title: text("seo_title"), description: text("seo_description"), keywords: parse<string[]>(row.seo_keywords_json, "seo_keywords_json") },
    rows: parse<ComparisonRow[]>(row.comparison_rows_json, "comparison_rows_json"),
    // Older cached records may predate the how-to column during a rolling deploy.
    steps: typeof row.steps_json === "string" ? parse<ComparisonStep[]>(row.steps_json, "steps_json") : [],
    contentHtml: text("content_html"), faqs: parse<ComparisonFaq[]>(row.faqs_json, "faqs_json"),
    relatedCalculatorSlugs: parse<string[]>(row.related_calculator_slugs_json, "related_calculator_slugs_json"), updatedAt: text("updated_at"),
  };
}

async function queryAll(): Promise<ComparisonPage[]> {
  try {
    const result = await getTursoClient().execute(`SELECT slug, name, description, comparison_type, left_label, right_label, seo_title, seo_description, seo_keywords_json, comparison_rows_json, steps_json, content_html, faqs_json, related_calculator_slugs_json, updated_at FROM comparison_pages WHERE status = 'published' ORDER BY sort_order, name`);
    return result.rows.map((row) => toComparison(row as Row));
  } catch (error) {
    // Source can be deployed before its accompanying migration. Keep the hub
    // available until the comparison table is created.
    if (String(error).toLowerCase().includes("no such table")) return [];
    throw error;
  }
}

async function queryOne(slug: string): Promise<ComparisonPage | null> {
  try {
    const result = await getTursoClient().execute({ sql: `SELECT slug, name, description, comparison_type, left_label, right_label, seo_title, seo_description, seo_keywords_json, comparison_rows_json, steps_json, content_html, faqs_json, related_calculator_slugs_json, updated_at FROM comparison_pages WHERE slug = ? AND status = 'published' LIMIT 1`, args: [slug] });
    return result.rows[0] ? toComparison(result.rows[0] as Row) : null;
  } catch (error) {
    if (String(error).toLowerCase().includes("no such table")) return null;
    throw error;
  }
}

export const getComparisons = unstable_cache(queryAll, ["comparison-pages"], { revalidate: false, tags: ["comparisons"] });
export async function getComparisonBySlug(slug: string) {
  return unstable_cache(() => queryOne(slug), ["comparison-page", slug], { revalidate: false, tags: ["comparisons", `comparison:${slug}`] })();
}
export async function getPublishedComparisonSlugsFresh() { return (await queryAll()).map((page) => page.slug); }
