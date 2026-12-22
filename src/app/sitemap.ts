import { MetadataRoute } from "next";
import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { getPublishedCalculatorSlugs } from "@/src/lib/calculators/repository";
import { categories } from "@/src/data/categories/Category";
import { getPublishedBlogSummaries } from "@/src/lib/blogs/repository";
import { STAMP_DUTY_STATES } from "@/src/data/states/stamp-duty-states";
import { ROAD_TAX_STATES } from "@/src/data/states/road-tax-states";
import { siteConfig } from "@/src/config/site";
import { getPublishedSitePageSlugs } from "@/src/lib/site-pages/repository";
import { getComparisons } from "@/src/lib/comparisons/repository";

const APP_DIRECTORY = join(process.cwd(), "src", "app");

// Turso stores CURRENT_TIMESTAMP values as UTC without an offset. Sitemap
// <lastmod> values must be ISO 8601, so emit the equivalent India time with
// its explicit +05:30 offset instead of passing through SQLite's space-only
// timestamp format.
function sitemapTimestampInIndia(value: string): string {
  const utc = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? new Date(`${value.replace(" ", "T")}Z`)
    : new Date(value);
  if (Number.isNaN(utc.getTime())) return value;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(utc).reduce<Record<string, string>>((result, part) => {
    if (part.type !== "literal") result[part.type] = part.value;
    return result;
  }, {});
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}+05:30`;
}

function getStaticAppRoutes(directory = APP_DIRECTORY): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      return getStaticAppRoutes(entryPath);
    }

    if (entry.name !== "page.tsx" && entry.name !== "page.ts") {
      return [];
    }

    const segments = relative(APP_DIRECTORY, directory)
      .split(sep)
      .filter(Boolean)
      .filter((segment) => !/^\(.+\)$/.test(segment));

    // Parameterized routes are generated below from their canonical data sources.
    if (segments.some((segment) => segment.includes("[") || segment.startsWith("@"))) {
      return [];
    }

    const route = segments.length ? `/${segments.join("/")}` : "/";
    return [route];
  });
}

// The sitemap is cached at the edge. CMS publishing invalidates this route, so
// additions and deletions appear promptly without making every crawler request
// invoke a Vercel function.
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;
  const [blogs, calculators, publishedSitePages, comparisons] = await Promise.all([
    getPublishedBlogSummaries(),
    getPublishedCalculatorSlugs(),
    getPublishedSitePageSlugs(),
    getComparisons(),
  ]);

  const calculatorUrls = calculators.map((slug) => ({
    url: `${baseUrl}/${slug}`,
  }));

  const categoryUrls = categories.map((category) => ({
    url: `${baseUrl}/category/${category.slug}`,
  }));

  const blogUrls = blogs.map((blog) => ({
    url: `${baseUrl}/blog/${blog.slug}`,
    lastModified: blog.updatedAt ?? blog.lastVerified ?? blog.publishedDate,
  }));

  const comparisonUrls = comparisons.map((comparison) => ({
    url: `${baseUrl}/compare/${comparison.slug}`,
    lastModified: sitemapTimestampInIndia(comparison.updatedAt),
  }));

  const stampDutyStateUrls = STAMP_DUTY_STATES.map((state) => ({
    url: `${baseUrl}/stamp-duty-calculator/${state.slug}`,
  }));

  const roadTaxStateUrls = ROAD_TAX_STATES.map((state) => ({
    url: `${baseUrl}/road-tax-calculator/${state.slug}`,
  }));

  const staticUrls = getStaticAppRoutes()
    .filter((route) => !["/about", "/privacy-policy", "/terms"].includes(route) || publishedSitePages.includes(route.slice(1)))
    .sort()
    .map((route) => ({
      url: route === "/" ? baseUrl : `${baseUrl}${route}`,
    }));

  return [
    ...staticUrls,
    ...categoryUrls,
    ...calculatorUrls,
    ...stampDutyStateUrls,
    ...roadTaxStateUrls,
    ...blogUrls,
    ...comparisonUrls,
  ];
}
