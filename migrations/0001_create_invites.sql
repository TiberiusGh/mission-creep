CREATE TABLE invites (
	code TEXT PRIMARY KEY,
	mission TEXT NOT NULL,
	photo BLOB,
	photo_type TEXT,
	created_at TEXT NOT NULL DEFAULT (datetime('now'))
) STRICT;
