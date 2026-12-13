CREATE TABLE IF NOT EXISTS organization_invitations (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL COLLATE NOCASE,
  role TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'INVITED' CHECK (status IN ('INVITED','ACCEPTED','REVOKED','EXPIRED')),
  expires_at TEXT NOT NULL,
  accepted_at TEXT,
  accepted_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_org_invitations_org_status ON organization_invitations(organization_id,status);
CREATE INDEX IF NOT EXISTS idx_org_invitations_token ON organization_invitations(token_hash,expires_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_org_invitation_pending_unique ON organization_invitations(organization_id,email) WHERE status='INVITED';
