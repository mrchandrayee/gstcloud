CREATE TABLE IF NOT EXISTS accountant_clients (
  id TEXT PRIMARY KEY NOT NULL,
  accountant_organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_organization_id TEXT REFERENCES organizations(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_gstin TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_mobile TEXT,
  client_state_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'INVITED' CHECK (status IN ('INVITED','ACTIVE','REVOKED')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(accountant_organization_id, client_gstin)
);
CREATE INDEX IF NOT EXISTS idx_accountant_clients_org ON accountant_clients(accountant_organization_id,status);

CREATE TABLE IF NOT EXISTS client_invitations (
  id TEXT PRIMARY KEY NOT NULL,
  client_id TEXT NOT NULL REFERENCES accountant_clients(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  accepted_at TEXT,
  accepted_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_client_invites_token ON client_invitations(token_hash,expires_at);
