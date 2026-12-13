CREATE TABLE IF NOT EXISTS return_drafts (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  gst_registration_id TEXT NOT NULL REFERENCES gst_registrations(id),
  accountant_client_id TEXT REFERENCES accountant_clients(id),
  return_type TEXT NOT NULL CHECK (return_type IN ('GSTR1','GSTR3B')),
  return_period TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','READY','FILED','REJECTED')),
  source_invoice_count INTEGER NOT NULL DEFAULT 0,
  taxable_value REAL NOT NULL DEFAULT 0,
  cgst REAL NOT NULL DEFAULT 0,
  sgst REAL NOT NULL DEFAULT 0,
  igst REAL NOT NULL DEFAULT 0,
  cess REAL NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(organization_id,gst_registration_id,return_type,return_period)
);
CREATE INDEX IF NOT EXISTS idx_return_drafts_org_period ON return_drafts(organization_id,return_period);
