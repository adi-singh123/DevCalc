INSERT OR IGNORE INTO site_pages (
  slug, name, page_type, seo_title, seo_description, keywords_json,
  canonical_path, body_html, status
) VALUES (
  'compare',
  'Compare Calculators and Life Decisions',
  'CollectionPage',
  'Compare Calculators and Life Decisions | DevCalc',
  'Compare practical calculator choices side by side with clear assumptions, useful results and related DevCalc tools.',
  json('["calculator comparisons","compare calculators","rent vs buy calculator","DevCalc comparisons"]'),
  '/compare',
  '<p>Comparison hub content is managed by the heading and description fields.</p>',
  'published'
);
