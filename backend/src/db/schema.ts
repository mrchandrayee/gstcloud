import { sqliteTable, text, real, integer } from 'drizzle-orm/sqlite-core';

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
