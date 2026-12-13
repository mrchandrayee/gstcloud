import { sqliteTable, text, real, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const clients = sqliteTable('clients', {
  id: text('id').primaryKey(),
  gstin: text('gstin').notNull().unique(),
  legalName: text('legal_name').notNull(),
  tradeName: text('trade_name'),
  stateCode: text('state_code').notNull(), // e.g. "29" for Karnataka
  email: text('email'),
  phone: text('phone'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const bankStatements = sqliteTable('bank_statements', {
  id: text('id').primaryKey(),
  clientId: text('client_id').references(() => clients.id),
  bankName: text('bank_name').notNull(),
  accountNumber: text('account_number'),
  periodFrom: text('period_from'),
  periodTo: text('period_to'),
  totalCredits: real('total_credits').default(0),
  totalDebits: real('total_debits').default(0),
  closingBalance: real('closing_balance').default(0),
  fileKey: text('file_key'),
  status: text('status').default('PARSED'),
  createdAt: text('created_at').notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  statementId: text('statement_id').references(() => bankStatements.id),
  date: text('date').notNull(),
  valueDate: text('value_date'),
  particulars: text('particulars').notNull(),
  chqNo: text('chq_no'),
  type: text('type').notNull(), // 'CR' or 'DR'
  amount: real('amount').notNull(),
  balance: real('balance'),
  category: text('category').notNull().default('OTHER'),
  taxRate: real('tax_rate').default(18),
  itcEligible: integer('itc_eligible').default(0), // 1 = eligible, 0 = ineligible
  taxableValue: real('taxable_value').default(0),
  igst: real('igst').default(0),
  cgst: real('cgst').default(0),
  sgst: real('sgst').default(0),
  notes: text('notes'),
});

export const gstReturns = sqliteTable('gst_returns', {
  id: text('id').primaryKey(),
  clientId: text('client_id').references(() => clients.id),
  statementId: text('statement_id'),
  returnType: text('return_type').notNull(), // 'GSTR1' or 'GSTR3B'
  returnPeriod: text('return_period').notNull(), // '112026'
  fy: text('fy').notNull(), // '2026-27'
  grossTurnover: real('gross_turnover').default(0),
  taxableTurnover: real('taxable_turnover').default(0),
  totalOutputTax: real('total_output_tax').default(0),
  totalItcClaimed: real('total_itc_claimed').default(0),
  netTaxPayable: real('net_tax_payable').default(0),
  isNil: integer('is_nil').default(0),
  status: text('status').default('DRAFT'), // DRAFT, READY, FILED
  portalJsonPayload: text('portal_json_payload'),
  createdAt: text('created_at').notNull(),
});

 
// Core production platform schema. Matching SQL migrations are in drizzle/migrations.
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  mobile: text('mobile').notNull(),
  passwordHash: text('password_hash').notNull(),
  emailVerifiedAt: text('email_verified_at'),
  termsAcceptedAt: text('terms_accepted_at'),
  privacyAcceptedAt: text('privacy_accepted_at'),
  termsVersion: text('terms_version'),
  privacyVersion: text('privacy_version'),
  status: text('status').notNull().default('ACTIVE'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [uniqueIndex('users_email_unique').on(table.email)]);

export const organizations = sqliteTable('organizations', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  legalName: text('legal_name').notNull(),
  workspaceType: text('workspace_type').notNull(),
  stateCode: text('state_code').notNull(),
  plan: text('plan').notNull().default('free'),
  status: text('status').notNull().default('ACTIVE'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const memberships = sqliteTable('memberships', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  workspaceType: text('workspace_type').notNull(),
  role: text('role').notNull(),
  status: text('status').notNull().default('ACTIVE'),
  createdAt: text('created_at').notNull(),
}, (table) => [uniqueIndex('memberships_user_org_unique').on(table.userId, table.organizationId), index('memberships_user_idx').on(table.userId)]);

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  tokenHash: text('token_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
  lastSeenAt: text('last_seen_at').notNull(),
}, (table) => [uniqueIndex('sessions_token_hash_unique').on(table.tokenHash)]);

export const authTokens = sqliteTable('auth_tokens', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  tokenHash: text('token_hash').notNull(),
  purpose: text('purpose').notNull(),
  expiresAt: text('expires_at').notNull(),
  usedAt: text('used_at'),
  createdAt: text('created_at').notNull(),
}, (table) => [uniqueIndex('auth_tokens_token_hash_unique').on(table.tokenHash)]);

export const gstRegistrations = sqliteTable('gst_registrations', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  gstin: text('gstin').notNull(),
  legalName: text('legal_name').notNull(),
  tradeName: text('trade_name'),
  stateCode: text('state_code').notNull(),
  registrationType: text('registration_type').notNull().default('REGULAR'),
  status: text('status').notNull().default('UNVERIFIED'),
  verifiedAt: text('verified_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [uniqueIndex('gst_registrations_org_gstin_unique').on(table.organizationId, table.gstin), index('gst_registrations_org_idx').on(table.organizationId)]);

export const invoices = sqliteTable('invoices', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  gstRegistrationId: text('gst_registration_id').notNull().references(() => gstRegistrations.id),
  invoiceNumber: text('invoice_number').notNull(),
  documentType: text('document_type').notNull(),
  invoiceDate: text('invoice_date').notNull(),
  placeOfSupply: text('place_of_supply').notNull(),
  buyerGstin: text('buyer_gstin'),
  buyerName: text('buyer_name').notNull(),
  buyerAddress: text('buyer_address'),
  buyerStateCode: text('buyer_state_code'),
  reverseCharge: integer('reverse_charge').notNull().default(0),
  notes: text('notes'),
  status: text('status').notNull().default('DRAFT'),
  irn: text('irn'),
  ackNumber: text('ack_number'),
  ackDate: text('ack_date'),
  taxableValue: real('taxable_value').notNull().default(0),
  cgst: real('cgst').notNull().default(0),
  sgst: real('sgst').notNull().default(0),
  igst: real('igst').notNull().default(0),
  cess: real('cess').notNull().default(0),
  grandTotal: real('grand_total').notNull().default(0),
  createdBy: text('created_by').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [uniqueIndex('invoices_org_gstin_number_unique').on(table.organizationId, table.gstRegistrationId, table.invoiceNumber), index('invoices_org_date_idx').on(table.organizationId, table.invoiceDate)]);

export const invoiceItems = sqliteTable('invoice_items', {
  id: text('id').primaryKey(),
  invoiceId: text('invoice_id').notNull().references(() => invoices.id),
  lineNumber: integer('line_number').notNull(),
  description: text('description').notNull(),
  hsnSac: text('hsn_sac').notNull(),
  quantity: real('quantity').notNull(),
  unit: text('unit').notNull(),
  unitPrice: real('unit_price').notNull(),
  discountPercent: real('discount_percent').notNull().default(0),
  taxableValue: real('taxable_value').notNull(),
  gstRate: real('gst_rate').notNull(),
  cgst: real('cgst').notNull().default(0),
  sgst: real('sgst').notNull().default(0),
  igst: real('igst').notNull().default(0),
  cess: real('cess').notNull().default(0),
  lineTotal: real('line_total').notNull(),
}, (table) => [index('invoice_items_invoice_idx').on(table.invoiceId)]);

export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').references(() => organizations.id),
  userId: text('user_id').references(() => users.id),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  metadata: text('metadata'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: text('created_at').notNull(),
}, (table) => [index('audit_logs_org_date_idx').on(table.organizationId, table.createdAt)]);

export const ewayBills = sqliteTable('eway_bills', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  invoiceId: text('invoice_id').notNull().references(() => invoices.id),
  documentNumber: text('document_number').notNull(),
  documentDate: text('document_date').notNull(),
  supplyType: text('supply_type').notNull(),
  transportMode: text('transport_mode').notNull(),
  vehicleNumber: text('vehicle_number'),
  transporterId: text('transporter_id'),
  transporterName: text('transporter_name'),
  distanceKm: integer('distance_km').notNull(),
  status: text('status').notNull().default('DRAFT'),
  ewbNumber: text('ewb_number'),
  validUntil: text('valid_until'),
  providerReference: text('provider_reference'),
  providerResponse: text('provider_response'),
  createdBy: text('created_by').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [index('eway_bills_org_date_idx').on(table.organizationId, table.createdAt)]);

export const accountantClients = sqliteTable('accountant_clients', {
  id: text('id').primaryKey(),
  accountantOrganizationId: text('accountant_organization_id').notNull().references(() => organizations.id),
  clientOrganizationId: text('client_organization_id').references(() => organizations.id),
  clientName: text('client_name').notNull(),
  clientGstin: text('client_gstin').notNull(),
  clientEmail: text('client_email').notNull(),
  clientMobile: text('client_mobile'),
  clientStateCode: text('client_state_code').notNull(),
  status: text('status').notNull().default('INVITED'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [uniqueIndex('accountant_clients_org_gstin_unique').on(table.accountantOrganizationId, table.clientGstin)]);

export const clientInvitations = sqliteTable('client_invitations', {
  id: text('id').primaryKey(),
  clientId: text('client_id').notNull().references(() => accountantClients.id),
  tokenHash: text('token_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  acceptedAt: text('accepted_at'),
  acceptedByUserId: text('accepted_by_user_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
}, (table) => [uniqueIndex('client_invitations_token_unique').on(table.tokenHash)]);

export const apiCredentials = sqliteTable('api_credentials', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  name: text('name').notNull(),
  keyPrefix: text('key_prefix').notNull(),
  keyHash: text('key_hash').notNull(),
  environment: text('environment').notNull(),
  scopesJson: text('scopes_json').notNull(),
  status: text('status').notNull().default('ACTIVE'),
  createdBy: text('created_by').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
  lastUsedAt: text('last_used_at'),
  revokedAt: text('revoked_at'),
}, (table) => [uniqueIndex('api_credentials_key_hash_unique').on(table.keyHash)]);

export const apiRequestLogs = sqliteTable('api_request_logs', {
  id: text('id').primaryKey(),
  credentialId: text('credential_id').references(() => apiCredentials.id),
  organizationId: text('organization_id').references(() => organizations.id),
  method: text('method').notNull(),
  path: text('path').notNull(),
  statusCode: integer('status_code').notNull(),
  durationMs: integer('duration_ms'),
  createdAt: text('created_at').notNull(),
}, (table) => [index('api_request_logs_org_date_idx').on(table.organizationId, table.createdAt)]);

export const returnDrafts = sqliteTable('return_drafts', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  gstRegistrationId: text('gst_registration_id').notNull().references(() => gstRegistrations.id),
  accountantClientId: text('accountant_client_id').references(() => accountantClients.id),
  returnType: text('return_type').notNull(),
  returnPeriod: text('return_period').notNull(),
  status: text('status').notNull().default('DRAFT'),
  sourceInvoiceCount: integer('source_invoice_count').notNull().default(0),
  taxableValue: real('taxable_value').notNull().default(0),
  cgst: real('cgst').notNull().default(0),
  sgst: real('sgst').notNull().default(0),
  igst: real('igst').notNull().default(0),
  cess: real('cess').notNull().default(0),
  payloadJson: text('payload_json').notNull(),
  createdBy: text('created_by').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [uniqueIndex('return_drafts_org_gstin_type_period_unique').on(table.organizationId, table.gstRegistrationId, table.returnType, table.returnPeriod), index('return_drafts_org_period_idx').on(table.organizationId, table.returnPeriod)]);

export const organizationInvitations = sqliteTable('organization_invitations', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  email: text('email').notNull(),
  role: text('role').notNull(),
  tokenHash: text('token_hash').notNull(),
  status: text('status').notNull().default('INVITED'),
  expiresAt: text('expires_at').notNull(),
  acceptedAt: text('accepted_at'),
  acceptedByUserId: text('accepted_by_user_id').references(() => users.id),
  createdBy: text('created_by').notNull().references(() => users.id),
  createdAt: text('created_at').notNull(),
}, (table) => [uniqueIndex('organization_invitations_token_hash_unique').on(table.tokenHash), index('organization_invitations_org_status_idx').on(table.organizationId, table.status)]);

export const authLoginAttempts = sqliteTable('auth_login_attempts', {
  email: text('email').notNull(),
  ipAddress: text('ip_address').notNull(),
  attempts: integer('attempts').notNull().default(0),
  windowStartedAt: text('window_started_at').notNull(),
  lockedUntil: text('locked_until'),
  updatedAt: text('updated_at').notNull(),
}, (table) => [uniqueIndex('auth_login_attempts_email_ip_unique').on(table.email, table.ipAddress)]);
