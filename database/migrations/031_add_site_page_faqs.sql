ALTER TABLE site_pages
  ADD COLUMN faqs_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(faqs_json));

UPDATE site_pages
SET faqs_json = json('[
  {"question":"What can I compare on DevCalc?","answer":"DevCalc comparison pages help you examine two choices side by side using assumptions, calculation results, key differences and related calculators."},
  {"question":"Are comparison calculator results guaranteed?","answer":"No. Results depend on the numbers and assumptions you enter. Use them for planning and verify important decisions with current official information or a qualified professional."},
  {"question":"How do I find a comparison calculator?","answer":"Use the search box above to filter the currently published comparison calculators by name, topic or the two options being compared."}
]')
WHERE slug = 'compare';
