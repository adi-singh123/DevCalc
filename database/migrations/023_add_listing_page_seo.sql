-- These records expose SEO controls for the two public collection pages in
-- the CMS. Their visual layouts remain code-owned; only metadata is editable.
INSERT OR IGNORE INTO site_pages (
  slug, name, page_type, seo_title, seo_description, keywords_json,
  canonical_path, body_html, status
) VALUES
  (
    'blog',
    'Blog listing',
    'CollectionPage',
    'DevCalc Blog: Calculator Guides, Formulas and Comparisons',
    'Read practical DevCalc guides about calculators, formulas, finance, health, education, vehicles and everyday calculations.',
    '["calculator guides","calculator formulas","calculator comparisons","finance calculator blog","DevCalc blog"]',
    '/blog',
    '<p>SEO settings for the DevCalc blog listing.</p>',
    'published'
  ),
  (
    'calculators',
    'All calculators listing',
    'CollectionPage',
    'All Free Online Calculators | DevCalc',
    'Browse free online calculators for finance, health, education, utility, maths and everyday calculations. Fast, accurate and easy to use.',
    '["online calculators","free calculators","finance calculators","health calculators","math calculators","DevCalc"]',
    '/calculators',
    '<p>SEO settings for the DevCalc calculator listing.</p>',
    'published'
  );
