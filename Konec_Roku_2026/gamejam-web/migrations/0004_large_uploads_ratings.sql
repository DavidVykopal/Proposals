-- Links to hosted builds and presentations, desktop builds and decks up to 1 GB (R2 multipart), 1-10 ratings in 10 categories.
ALTER TABLE projects ADD COLUMN build_url TEXT NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN deck_url TEXT NOT NULL DEFAULT '';
ALTER TABLE projects ADD COLUMN deck_key TEXT;
ALTER TABLE projects ADD COLUMN deck_bytes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE projects ADD COLUMN desktop_key TEXT;
ALTER TABLE projects ADD COLUMN desktop_bytes INTEGER NOT NULL DEFAULT 0;

-- widen the kind check and add multipart state, keeping tokens that are in use right now
CREATE TABLE upload_tokens_new (
  token_hash TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('build', 'cover', 'video', 'apk', 'deck', 'desktop')),
  expires_at INTEGER NOT NULL,
  mp_id TEXT,
  mp_key TEXT,
  mp_size INTEGER
);
INSERT INTO upload_tokens_new (token_hash, project_id, user_id, kind, expires_at) SELECT token_hash, project_id, user_id, kind, expires_at FROM upload_tokens;
DROP TABLE upload_tokens;
ALTER TABLE upload_tokens_new RENAME TO upload_tokens;

CREATE TABLE upload_parts (
  token_hash TEXT NOT NULL REFERENCES upload_tokens(token_hash) ON DELETE CASCADE,
  part INTEGER NOT NULL,
  etag TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  PRIMARY KEY (token_hash, part)
);

CREATE TABLE ratings (
  voter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (voter_id, project_id, category)
);
CREATE INDEX ratings_project ON ratings(project_id);
