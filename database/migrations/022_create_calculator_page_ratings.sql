CREATE TABLE IF NOT EXISTS page_ratings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  page_path TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(page_path, visitor_hash)
);

CREATE INDEX IF NOT EXISTS idx_page_ratings_path
  ON page_ratings(page_path);
