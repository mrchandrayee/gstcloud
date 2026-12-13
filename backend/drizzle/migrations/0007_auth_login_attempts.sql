CREATE TABLE IF NOT EXISTS auth_login_attempts (
  email TEXT NOT NULL COLLATE NOCASE,
  ip_address TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TEXT NOT NULL,
  locked_until TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(email,ip_address)
);
CREATE INDEX IF NOT EXISTS idx_auth_login_attempts_lock ON auth_login_attempts(locked_until);
