CREATE TABLE IF NOT EXISTS shipsite_sessions (id TEXT PRIMARY KEY,token_hash TEXT NOT NULL,user_sub TEXT NOT NULL,user_email TEXT,expires_at TEXT NOT NULL);
