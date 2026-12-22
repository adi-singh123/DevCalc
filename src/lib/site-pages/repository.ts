import "server-only";

import { unstable_cache } from "next/cache";
import { getTursoClient } from "@/src/lib/db/turso";

export type SitePage = {
  slug: string;
  name: string;
  pageType: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  canonicalPath: string;
  bodyHtml: string;
  faqs: { question: string; answer: string }[];
  updatedAt: string;
};

type SitePageRow = Record<string, unknown>;

async function withRetry<T>(operation: () => Promise<T>, label: string): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 400));
      }
    }
  }

  throw new Error(`Turso query failed after retries: ${label}`, { cause: lastError });
}

function requiredText(value: unknown, column: string): string {
  if (typeof value !== "string" || !value.trim()) throw new Error(`Invalid site_pages value for ${column}.`);
  return value;
}

function rowToSitePage(row: SitePageRow): SitePage {
  const keywords = JSON.parse(requiredText(row.keywords_json, "keywords_json")) as unknown;
  if (!Array.isArray(keywords) || keywords.some((item) => typeof item !== "string")) {
    throw new Error("Invalid site_pages keywords_json value.");
  }
  return {
    slug: requiredText(row.slug, "slug"),
    name: requiredText(row.name, "name"),
    pageType: requiredText(row.page_type, "page_type"),
    seoTitle: requiredText(row.seo_title, "seo_title"),
    seoDescription: requiredText(row.seo_description, "seo_description"),
    keywords,
    canonicalPath: requiredText(row.canonical_path, "canonical_path"),
    bodyHtml: requiredText(row.body_html, "body_html"),
    faqs: typeof row.faqs_json === "string" ? JSON.parse(row.faqs_json) as { question: string; answer: string }[] : [],
    updatedAt: requiredText(row.updated_at, "updated_at"),
  };
}

async function queryPublishedSitePage(slug: string): Promise<SitePage | null> {
  const result = await withRetry(
    () => getTursoClient().execute({
      sql: `SELECT slug, name, page_type, seo_title, seo_description, keywords_json,
        canonical_path, body_html, faqs_json, updated_at FROM site_pages
        WHERE slug = ? AND status = 'published' LIMIT 1`,
      args: [slug],
    }),
    `published site page ${slug}`,
  );
  const row = result.rows[0];
  return row ? rowToSitePage(row as SitePageRow) : null;
}

export function getPublishedSitePage(slug: string): Promise<SitePage | null> {
  const getCachedPage = unstable_cache(
    () => queryPublishedSitePage(slug),
    ["published-site-page", slug],
    // CMS explicitly invalidates this tag after a save. A timed refresh would
    // regenerate unrelated static listing and policy pages every minute.
    { revalidate: false, tags: ["site-pages", `site-page:${slug}`] },
  );
  return getCachedPage();
}

export async function getPublishedSitePageSlugsFresh(): Promise<string[]> {
  const result = await withRetry(
    () => getTursoClient().execute("SELECT slug FROM site_pages WHERE status = 'published'"),
    "published site page slugs",
  );
  return result.rows.map((row) => requiredText(row.slug, "slug"));
}

const getPublishedSitePageSlugsCached = unstable_cache(
  getPublishedSitePageSlugsFresh,
  ["published-site-page-slugs"],
  { revalidate: false, tags: ["site-pages"] },
);

export function getPublishedSitePageSlugs(): Promise<string[]> {
  return getPublishedSitePageSlugsCached();
}
