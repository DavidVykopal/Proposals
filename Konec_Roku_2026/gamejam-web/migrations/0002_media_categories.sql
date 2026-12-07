-- Uploaded video and APK files (R2) next to the web build, and category voting.
ALTER TABLE projects ADD COLUMN video_key TEXT;
ALTER TABLE projects ADD COLUMN video_bytes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE projects ADD COLUMN apk_key TEXT;
ALTER TABLE projects ADD COLUMN apk_bytes INTEGER NOT NULL DEFAULT 0;

-- upload tokens are short-lived (30 min), recreating the table only widens the kind check
DROP TABLE upload_tokens;
CREATE TABLE upload_tokens (
  token_hash TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('build', 'cover', 'video', 'apk')),
  expires_at INTEGER NOT NULL
);

CREATE TABLE category_votes (
  voter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('vizual', 'hratelnost', 'potencial')),
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (voter_id, category)
);
