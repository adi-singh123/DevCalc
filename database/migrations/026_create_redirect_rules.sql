CREATE TABLE IF NOT EXISTS redirect_rules (
  source_path TEXT PRIMARY KEY NOT NULL,
  destination_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code = 301),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS redirect_rules_updated_at ON redirect_rules(updated_at DESC);
