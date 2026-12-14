-- Keep registrations, timestamps, owners, builds and existing foreign keys intact.
CREATE TABLE project_members (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, project_id)
);
INSERT INTO project_members SELECT user_id, project_id, joined_at FROM members;
DROP TABLE members;
ALTER TABLE project_members RENAME TO members;
CREATE INDEX members_project ON members(project_id);
