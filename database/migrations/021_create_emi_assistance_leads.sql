CREATE TABLE IF NOT EXISTS emi_assistance_leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  loan_amount REAL NOT NULL,
  annual_interest_rate REAL NOT NULL,
  tenure_years INTEGER NOT NULL,
  estimated_emi REAL NOT NULL,
  consent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'closed', 'spam')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_emi_assistance_leads_status_created_at
  ON emi_assistance_leads(status, created_at DESC);
