CREATE TABLE IF NOT EXISTS comparison_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  comparison_type TEXT NOT NULL,
  left_label TEXT NOT NULL,
  right_label TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL,
  seo_keywords_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(seo_keywords_json)),
  comparison_rows_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(comparison_rows_json)),
  content_html TEXT NOT NULL DEFAULT '',
  faqs_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(faqs_json)),
  related_calculator_slugs_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(related_calculator_slugs_json)),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_comparison_pages_status_sort
  ON comparison_pages (status, sort_order, name);

CREATE TRIGGER IF NOT EXISTS trg_comparison_pages_updated_at
AFTER UPDATE ON comparison_pages
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
  UPDATE comparison_pages SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

INSERT OR IGNORE INTO comparison_pages (
  slug, name, description, comparison_type, left_label, right_label,
  seo_title, seo_description, seo_keywords_json, comparison_rows_json,
  content_html, faqs_json, related_calculator_slugs_json, status, sort_order
) VALUES (
  'rent-vs-buy',
  'Rent vs Buy Calculator',
  'Compare the long-term cost of renting with buying a home using your own property price, rent, down payment, loan, maintenance and growth assumptions.',
  'rent-vs-buy', 'Renting', 'Buying',
  'Rent vs Buy Calculator India: Compare Home Costs | DevCalc',
  'Compare renting versus buying a home in India. Estimate monthly costs, home-loan payments, ownership equity and a potential break-even year using your own assumptions.',
  json('["rent vs buy calculator india","renting vs buying a home","buy or rent house calculator","home purchase break even calculator"]'),
  json('[
    {"criterion":"Upfront cash","left":"Security deposit and moving costs","right":"Down payment, stamp duty, registration and setup costs"},
    {"criterion":"Monthly commitment","left":"Rent can rise at renewal","right":"EMI plus maintenance, insurance and taxes"},
    {"criterion":"Flexibility","left":"Usually easier to relocate","right":"Selling or moving can take time and cost money"},
    {"criterion":"Long-term value","left":"No ownership equity, but savings can be invested","right":"Builds home equity; value can rise or fall"},
    {"criterion":"Best fit","left":"Short or uncertain stay","right":"Longer stay with stable finances and emergency savings"}
  ]'),
  '<h2>Use a realistic time horizon</h2><p>A rent-versus-buy decision depends heavily on how long you expect to stay. Buying has larger upfront costs, while renting may cost less during a short stay. This calculator estimates both paths with the assumptions you enter; it does not predict property prices or investment returns.</p><h2>What the estimate includes</h2><p>The buying side combines your loan payment, down payment, purchase costs, maintenance and expected equity. The renting side combines rent, annual rent increases and the assumed return on money you keep invested instead of using as a down payment. Review each assumption before making a financial decision.</p><h2>Important limitations</h2><p>Property appreciation, interest rates, rent growth, taxes, insurance, repairs, selling costs and investment returns can differ substantially. The results are an educational comparison, not financial, tax, legal or investment advice.</p>',
  json('[
    {"question":"Does a lower monthly EMI mean buying is better?","answer":"No. Compare the down payment, purchase costs, maintenance, equity and how long you expect to stay, not only the monthly EMI."},
    {"question":"What is the break-even year?","answer":"It is the first year in this estimate when the buying position becomes equal to or higher than the renting position under the assumptions you entered. It is not guaranteed."},
    {"question":"Should I include stamp duty and registration costs?","answer":"Yes. Enter them as a percentage of the property price so the ownership estimate includes common purchase costs."},
    {"question":"Can property prices fall?","answer":"Yes. Use a conservative appreciation assumption and review a few scenarios before relying on the comparison."}
  ]'),
  json('["emi-calculator","home-loan-prepayment-calculator","stamp-duty-calculator","sip-calculator"]'),
  'published', 1
);
