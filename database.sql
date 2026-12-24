CREATE TABLE IF NOT EXISTS roasts (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	username TEXT NOT NULL UNIQUE,
	response TEXT NOT NULL,
	etag TEXT,
	latest_event_at TEXT,
	opted_out INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL DEFAULT (datetime('now')),
	updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Roast history: every regenerated roast is appended here, not overwritten,
-- so "your roast changed because you shipped N commits" is answerable later.
CREATE TABLE IF NOT EXISTS roast_history (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	username TEXT NOT NULL,
	response TEXT NOT NULL,
	latest_event_at TEXT,
	created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_roast_history_username ON roast_history (username);
