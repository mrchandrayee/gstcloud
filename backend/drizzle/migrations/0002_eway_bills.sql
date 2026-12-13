CREATE TABLE IF NOT EXISTS eway_bills (
  id TEXT PRIMARY KEY NOT NULL,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  invoice_id TEXT NOT NULL REFERENCES invoices(id),
  document_number TEXT NOT NULL,
  document_date TEXT NOT NULL,
  supply_type TEXT NOT NULL CHECK (supply_type IN ('OUTWARD','INWARD')),
  transport_mode TEXT NOT NULL CHECK (transport_mode IN ('ROAD','RAIL','AIR','SHIP')),
  vehicle_number TEXT,
  transporter_id TEXT,
  transporter_name TEXT,
  distance_km INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','READY','SUBMITTED','GENERATED','FAILED','CANCELLED')),
  ewb_number TEXT,
  valid_until TEXT,
  provider_reference TEXT,
  provider_response TEXT,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eway_bills_org_date ON eway_bills(organization_id,created_at);
CREATE INDEX IF NOT EXISTS idx_eway_bills_invoice ON eway_bills(invoice_id);
