CREATE TABLE
    IF NOT EXISTS titles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        topic TEXT NOT NULL,
        title TEXT NOT NULL UNIQUE,
        tag TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

CREATE INDEX IF NOT EXISTS idx_titles_tag ON titles (tag);

CREATE INDEX IF NOT EXISTS idx_titles_topic ON titles (topic);