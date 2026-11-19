/**
 * MOCK DATA — Accountant Workspace
 * All data is simulated. No real GST API calls are made.
 */

// ─── CLIENTS ────────────────────────────────────────────────────────────────

export interface AccountantClient {
  id: string
  clientName: string
  legalName: string
  clientGstin: string
  clientState: string
  clientStateCode: string
  contactName: string
  contactEmail: string
  contactMobile: string
  billingModel: "accountant_pays" | "client_pays"
  clientPlan: "free" | "starter" | "growth" | "enterprise"
  delegationStatus: "active" | "pending" | "revoked"
  gstinCount: number
  invoicesThisMonth: number
  irnsThisMonth: number
  totalInvoiceValue: number
  lastActivity: string
  addedAt: string
  filingStatus: {
    gstr1: "filed" | "pending" | "overdue"
    gstr3b: "filed" | "pending" | "overdue"
  }
}

export const MOCK_CLIENTS: AccountantClient[] = [
  {
    id: "client_001",
    clientName: "ACME Technologies Pvt Ltd",
    legalName: "ACME Technologies Private Limited",
    clientGstin: "27AABCU9603R1ZM",
    clientState: "Maharashtra", clientStateCode: "27",
    contactName: "Priya Sharma", contactEmail: "priya@acmetech.com", contactMobile: "9876543210",
    billingModel: "accountant_pays", clientPlan: "growth",
    delegationStatus: "active", gstinCount: 2,
    invoicesThisMonth: 23, irnsThisMonth: 22, totalInvoiceValue: 1420000,
    lastActivity: "2024-01-15", addedAt: "2023-06-01",
    filingStatus: { gstr1: "pending", gstr3b: "pending" },
  },
  {
    id: "client_002",
    clientName: "Sunrise Traders Pvt Ltd",
    legalName: "Sunrise Traders Private Limited",
    clientGstin: "29AAFCD5862R1ZR",
    clientState: "Karnataka", clientStateCode: "29",
    contactName: "Rajesh Kumar", contactEmail: "rajesh@sunrise.com", contactMobile: "9123456789",
    billingModel: "client_pays", clientPlan: "starter",
    delegationStatus: "active", gstinCount: 1,
    invoicesThisMonth: 18, irnsThisMonth: 18, totalInvoiceValue: 890000,
    lastActivity: "2024-01-14", addedAt: "2023-07-15",
    filingStatus: { gstr1: "filed", gstr3b: "pending" },
  },
  {
    id: "client_003",
    clientName: "Metro Retail Ltd",
    legalName: "Metro Retail Limited",
    clientGstin: "07AAGFF2194N1Z1",
    clientState: "Delhi", clientStateCode: "07",
    contactName: "Amit Verma", contactEmail: "amit@metroretail.com", contactMobile: "9988776655",
    billingModel: "accountant_pays", clientPlan: "growth",
    delegationStatus: "active", gstinCount: 3,
    invoicesThisMonth: 41, irnsThisMonth: 39, totalInvoiceValue: 2150000,
    lastActivity: "2024-01-13", addedAt: "2023-08-10",
    filingStatus: { gstr1: "overdue", gstr3b: "overdue" },
  },
  {
    id: "client_004",
    clientName: "Global Traders Pvt Ltd",
    legalName: "Global Traders Private Limited",
    clientGstin: "24AABCG1234R1ZP",
    clientState: "Gujarat", clientStateCode: "24",
    contactName: "Sneha Patel", contactEmail: "sneha@globaltraders.com", contactMobile: "9876512340",
    billingModel: "client_pays", clientPlan: "free",
    delegationStatus: "pending", gstinCount: 1,
    invoicesThisMonth: 0, irnsThisMonth: 0, totalInvoiceValue: 0,
    lastActivity: "—", addedAt: "2024-01-10",
    filingStatus: { gstr1: "pending", gstr3b: "pending" },
  },
  {
    id: "client_005",
    clientName: "Veritas Corp",
    legalName: "Veritas Corporation Pvt Ltd",
    clientGstin: "33AAACV1234R1ZM",
    clientState: "Tamil Nadu", clientStateCode: "33",
    contactName: "Karthik R", contactEmail: "karthik@veritas.com", contactMobile: "9000012345",
    billingModel: "accountant_pays", clientPlan: "enterprise",
    delegationStatus: "active", gstinCount: 5,
    invoicesThisMonth: 67, irnsThisMonth: 65, totalInvoiceValue: 3840000,
    lastActivity: "2024-01-15", addedAt: "2023-03-20",
    filingStatus: { gstr1: "filed", gstr3b: "filed" },
  },
  {
    id: "client_006",
    clientName: "Nexus Trading Co",
    legalName: "Nexus Trading Company",
    clientGstin: "09AAACN5678R1ZC",
    clientState: "Uttar Pradesh", clientStateCode: "09",
    contactName: "Vikash Yadav", contactEmail: "vikash@nexus.com", contactMobile: "9123456000",
    billingModel: "accountant_pays", clientPlan: "starter",
    delegationStatus: "active", gstinCount: 2,
    invoicesThisMonth: 12, irnsThisMonth: 12, totalInvoiceValue: 680000,
    lastActivity: "2024-01-12", addedAt: "2023-09-05",
    filingStatus: { gstr1: "pending", gstr3b: "pending" },
  },
]

// ─── FILING CALENDAR ─────────────────────────────────────────────────────────

export interface FilingDeadline {
  id: string
  clientId: string
  clientName: string
  clientGstin: string
  filingType: "GSTR-1" | "GSTR-3B" | "GSTR-9" | "GSTR-4"
  dueDate: string
  status: "filed" | "pending" | "overdue"
  priority: "high" | "medium" | "low"
  notes?: string
}

export const MOCK_FILINGS: FilingDeadline[] = [
  { id: "f1", clientId: "client_003", clientName: "Metro Retail Ltd", clientGstin: "07AAGFF2194N1Z1", filingType: "GSTR-1", dueDate: "2024-01-11", status: "overdue", priority: "high", notes: "Overdue by 4 days" },
  { id: "f2", clientId: "client_003", clientName: "Metro Retail Ltd", clientGstin: "07AAGFF2194N1Z1", filingType: "GSTR-3B", dueDate: "2024-01-20", status: "overdue", priority: "high" },
  { id: "f3", clientId: "client_001", clientName: "ACME Technologies Pvt Ltd", clientGstin: "27AABCU9603R1ZM", filingType: "GSTR-1", dueDate: "2024-02-11", status: "pending", priority: "medium" },
  { id: "f4", clientId: "client_001", clientName: "ACME Technologies Pvt Ltd", clientGstin: "27AABCU9603R1ZM", filingType: "GSTR-3B", dueDate: "2024-02-20", status: "pending", priority: "medium" },
  { id: "f5", clientId: "client_002", clientName: "Sunrise Traders Pvt Ltd", clientGstin: "29AAFCD5862R1ZR", filingType: "GSTR-3B", dueDate: "2024-01-20", status: "pending", priority: "high" },
  { id: "f6", clientId: "client_005", clientName: "Veritas Corp", clientGstin: "33AAACV1234R1ZM", filingType: "GSTR-1", dueDate: "2024-01-11", status: "filed", priority: "low", notes: "Filed on 9 Jan 2024" },
  { id: "f7", clientId: "client_005", clientName: "Veritas Corp", clientGstin: "33AAACV1234R1ZM", filingType: "GSTR-3B", dueDate: "2024-01-20", status: "filed", priority: "low", notes: "Filed on 18 Jan 2024" },
  { id: "f8", clientId: "client_006", clientName: "Nexus Trading Co", clientGstin: "09AAACN5678R1ZC", filingType: "GSTR-1", dueDate: "2024-02-11", status: "pending", priority: "medium" },
  { id: "f9", clientId: "client_006", clientName: "Nexus Trading Co", clientGstin: "09AAACN5678R1ZC", filingType: "GSTR-3B", dueDate: "2024-02-20", status: "pending", priority: "low" },
  { id: "f10", clientId: "client_002", clientName: "Sunrise Traders Pvt Ltd", clientGstin: "29AAFCD5862R1ZR", filingType: "GSTR-1", dueDate: "2024-01-11", status: "filed", priority: "low", notes: "Filed on 10 Jan 2024" },
  { id: "f11", clientId: "client_001", clientName: "ACME Technologies Pvt Ltd", clientGstin: "27AABCU9603R1ZM", filingType: "GSTR-9", dueDate: "2024-03-31", status: "pending", priority: "low", notes: "Annual return" },
]

// ─── RECONCILIATION ──────────────────────────────────────────────────────────

export interface ReconRecord {
  id: string
  invoiceNumber: string
  date: string
  supplierGstin: string
  supplierName: string
  taxableAmount: number
  igst: number
  cgst: number
  sgst: number
  totalTax: number
  status: "matched" | "mismatched" | "missing_in_purchase" | "missing_in_gstr2b"
  matchType?: "exact" | "partial" | "value_mismatch"
  discrepancy?: string
}

export const MOCK_RECONCILIATION: ReconRecord[] = [
  { id: "r1", invoiceNumber: "INV/2024/001", date: "2024-01-05", supplierGstin: "27AABCU9603R1ZM", supplierName: "ACME Technologies Pvt Ltd", taxableAmount: 100000, igst: 0, cgst: 9000, sgst: 9000, totalTax: 18000, status: "matched", matchType: "exact" },
  { id: "r2", invoiceNumber: "INV/2024/002", date: "2024-01-07", supplierGstin: "29AAFCD5862R1ZR", supplierName: "Tech Solutions India LLP", taxableAmount: 50000, igst: 9000, cgst: 0, sgst: 0, totalTax: 9000, status: "matched", matchType: "exact" },
  { id: "r3", invoiceNumber: "INV/2024/003", date: "2024-01-08", supplierGstin: "07AAGFF2194N1Z1", supplierName: "Global Traders Pvt Ltd", taxableAmount: 25000, igst: 4500, cgst: 0, sgst: 0, totalTax: 4500, status: "mismatched", matchType: "value_mismatch", discrepancy: "Taxable amount differs: ₹25,000 (your books) vs ₹24,500 (GSTR-2B)" },
  { id: "r4", invoiceNumber: "INV/2024/004", date: "2024-01-10", supplierGstin: "24AABCG1234R1ZP", supplierName: "Sunrise Enterprises", taxableAmount: 75000, igst: 13500, cgst: 0, sgst: 0, totalTax: 13500, status: "missing_in_gstr2b", discrepancy: "Invoice not found in GSTR-2B. Supplier may not have filed GSTR-1." },
  { id: "r5", invoiceNumber: "INV/2024/005", date: "2024-01-12", supplierGstin: "33AAACV1234R1ZM", supplierName: "Veritas Corp", taxableAmount: 120000, igst: 0, cgst: 10800, sgst: 10800, totalTax: 21600, status: "matched", matchType: "exact" },
  { id: "r6", invoiceNumber: "G2B/2024/006", date: "2024-01-14", supplierGstin: "09AAACN5678R1ZC", supplierName: "Nexus Trading Co", taxableAmount: 40000, igst: 7200, cgst: 0, sgst: 0, totalTax: 7200, status: "missing_in_purchase", discrepancy: "Found in GSTR-2B but not in your purchase register. Add to your books." },
  { id: "r7", invoiceNumber: "INV/2024/007", date: "2024-01-15", supplierGstin: "27AABCU9603R1ZM", supplierName: "ACME Technologies Pvt Ltd", taxableAmount: 60000, igst: 0, cgst: 5400, sgst: 5400, totalTax: 10800, status: "matched", matchType: "exact" },
]

// ─── AUDIT LOG ──────────────────────────────────────────────────────────────

export interface AuditEntry {
  id: string
  timestamp: string
  actor: string
  action: string
  target: string
  clientName?: string
  details?: string
  ip: string
}

export const MOCK_AUDIT: AuditEntry[] = [
  { id: "a1", timestamp: "2024-01-15T10:30:00", actor: "CA Sharma", action: "Generated IRN", target: "INV/2024/023", clientName: "ACME Technologies Pvt Ltd", ip: "103.21.244.0" },
  { id: "a2", timestamp: "2024-01-15T09:15:00", actor: "CA Sharma", action: "Viewed Client", target: "Metro Retail Ltd", clientName: "Metro Retail Ltd", ip: "103.21.244.0" },
  { id: "a3", timestamp: "2024-01-14T16:20:00", actor: "Associate Jain", action: "Cancelled IRN", target: "INV/2024/019", clientName: "Sunrise Traders Pvt Ltd", ip: "103.21.244.1" },
  { id: "a4", timestamp: "2024-01-14T14:00:00", actor: "CA Sharma", action: "Added Client", target: "Global Traders Pvt Ltd", clientName: "Global Traders Pvt Ltd", details: "Delegation request sent", ip: "103.21.244.0" },
  { id: "a5", timestamp: "2024-01-13T11:45:00", actor: "Associate Jain", action: "Generated E-Way Bill", target: "EWB 351234567891", clientName: "Sunrise Traders Pvt Ltd", ip: "103.21.244.1" },
  { id: "a6", timestamp: "2024-01-13T09:00:00", actor: "CA Sharma", action: "Generated Report", target: "Invoice Summary — Jan 2024", clientName: "Veritas Corp", ip: "103.21.244.0" },
  { id: "a7", timestamp: "2024-01-12T15:30:00", actor: "CA Sharma", action: "Revoked Access", target: "Old Client Inc", details: "Access revoked by firm", ip: "103.21.244.0" },
  { id: "a8", timestamp: "2024-01-12T10:00:00", actor: "CA Sharma", action: "Submitted Production App", target: "TechSoft ERP Integration", ip: "103.21.244.0" },
]

// ─── FIRM TEAM ──────────────────────────────────────────────────────────────

export interface FirmMember {
  id: string
  name: string
  email: string
  role: "principal" | "senior_associate" | "associate" | "viewer"
  status: "active" | "invited" | "inactive"
  assignedClients: string[]
  lastActive: string
  joinedAt: string
}

export const MOCK_FIRM_TEAM: FirmMember[] = [
  { id: "ft1", name: "CA Rohit Sharma", email: "rohit@sharma-associates.com", role: "principal", status: "active", assignedClients: ["client_001", "client_003", "client_005"], lastActive: "2024-01-15", joinedAt: "2023-01-01" },
  { id: "ft2", name: "Anjali Jain", email: "anjali@sharma-associates.com", role: "senior_associate", status: "active", assignedClients: ["client_002", "client_006"], lastActive: "2024-01-14", joinedAt: "2023-03-15" },
  { id: "ft3", name: "Vikram Singh", email: "vikram@sharma-associates.com", role: "associate", status: "active", assignedClients: ["client_004"], lastActive: "2024-01-13", joinedAt: "2023-06-01" },
  { id: "ft4", name: "Deepa Nair", email: "deepa@sharma-associates.com", role: "viewer", status: "invited", assignedClients: [], lastActive: "—", joinedAt: "2024-01-14" },
]

// ─── CLIENT-SPECIFIC INVOICE DATA ────────────────────────────────────────────

export interface ClientInvoice {
  id: string
  clientId: string
  invoiceNumber: string
  date: string
  buyerName: string
  buyerGstin: string
  amount: number
  status: "generated" | "cancelled" | "draft" | "failed"
  irn?: string
}

export const MOCK_CLIENT_INVOICES: ClientInvoice[] = [
  { id: "ci1", clientId: "client_001", invoiceNumber: "ACME/2024/INV/023", date: "2024-01-15", buyerName: "Tech Solutions India LLP", buyerGstin: "29AAFCD5862R1ZR", amount: 165200, status: "generated", irn: "2f8e6c9a7b1d4e3f5c8a9b0d1e2f3a4b..." },
  { id: "ci2", clientId: "client_001", invoiceNumber: "ACME/2024/INV/022", date: "2024-01-14", buyerName: "Global Traders Pvt Ltd", buyerGstin: "07AAGFF2194N1Z1", amount: 59000, status: "generated" },
  { id: "ci3", clientId: "client_001", invoiceNumber: "ACME/2024/INV/021", date: "2024-01-13", buyerName: "Metro Retail Ltd", buyerGstin: "07AAGFF2194N1Z1", amount: 53100, status: "cancelled" },
  { id: "ci4", clientId: "client_002", invoiceNumber: "SUN/2024/018", date: "2024-01-14", buyerName: "ACME Technologies", buyerGstin: "27AABCU9603R1ZM", amount: 89000, status: "generated" },
  { id: "ci5", clientId: "client_003", invoiceNumber: "METRO/2024/041", date: "2024-01-13", buyerName: "Nexus Trading", buyerGstin: "09AAACN5678R1ZC", amount: 215000, status: "generated" },
  { id: "ci6", clientId: "client_005", invoiceNumber: "VER/2024/067", date: "2024-01-15", buyerName: "Multiple Buyers", buyerGstin: "various", amount: 3840000, status: "generated" },
]

// ─── DELEGATION WORKFLOW ─────────────────────────────────────────────────────

export interface DelegationRequest {
  id: string
  clientName: string
  clientGstin: string
  contactEmail: string
  status: "pending_approval" | "approved" | "rejected"
  sentAt: string
  respondedAt?: string
  billingModel: "accountant_pays" | "client_pays"
}

export const MOCK_DELEGATION_REQUESTS: DelegationRequest[] = [
  { id: "dr1", clientName: "Global Traders Pvt Ltd", clientGstin: "24AABCG1234R1ZP", contactEmail: "sneha@globaltraders.com", status: "pending_approval", sentAt: "2024-01-10", billingModel: "client_pays" },
]

// ─── CONSolidATED REPORT DATA ────────────────────────────────────────────────

export interface ConsolidatedSummary {
  clientName: string
  clientGstin: string
  totalInvoices: number
  totalValue: number
  totalTax: number
  irnsGenerated: number
  cancelledInvoices: number
  filingStatus: string
}

export const MOCK_CONSOLIDATED: ConsolidatedSummary[] = MOCK_CLIENTS
  .filter((c) => c.delegationStatus === "active")
  .map((c) => ({
    clientName: c.clientName,
    clientGstin: c.clientGstin,
    totalInvoices: c.invoicesThisMonth,
    totalValue: c.totalInvoiceValue,
    totalTax: Math.round(c.totalInvoiceValue * 0.18),
    irnsGenerated: c.irnsThisMonth,
    cancelledInvoices: c.invoicesThisMonth - c.irnsThisMonth,
    filingStatus: c.filingStatus.gstr1 === "overdue" ? "Overdue" : c.filingStatus.gstr1 === "filed" ? "Filed" : "Pending",
  }))
