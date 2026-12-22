ALTER TABLE comparison_pages
  ADD COLUMN steps_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(steps_json));

UPDATE comparison_pages
SET steps_json = json('[
  {"step":1,"title":"Enter your renting assumptions","description":"Add your current monthly rent, expected annual rent increase, investment return and the years you expect to stay."},
  {"step":2,"title":"Enter your buying assumptions","description":"Add the home price, down payment, loan rate, tenure, ownership costs and expected property appreciation."},
  {"step":3,"title":"Compare both paths","description":"Select Compare Renting and Buying to estimate monthly EMI, home equity, renter investment value and a possible break-even year."},
  {"step":4,"title":"Review assumptions before deciding","description":"Test conservative assumptions and confirm actual lender, state and property costs before making a decision."}
]')
WHERE slug = 'rent-vs-buy';
