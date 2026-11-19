/**
 * MOCK DATA — Platform Admin Workspace
 * All data is simulated. No real tenant or billing operations.
 */

// ─── TENANTS ─────────────────────────────────────────────────────────────────

export interface Tenant {
  id: string
  orgName: string
  accountType: "business" | "accountant" | "developer" | "partner"
  plan: "free" | "starter" | "growth" | "enterprise"
  status: "active" | "suspended" | "trial"
  gstinCount: number
  irnLimit: number
  irnUsed: number
  apiCallsThisMonth: number
  seatCount: number
  seatLimit: number
  state: string
  mrr: number
  joinedAt: string
  lastActive: string
  billingEmail: string
  contactName: string
  contactEmail: string
  contactMobile: string
  whiteLabel: boolean
  partnerId?: string
}

export const MOCK_TENANTS: Tenant[] = [
  { id: "t001", orgName: "ACME Technologies Pvt Ltd", accountType: "business", plan: "growth", status: "active", gstinCount: 2, irnLimit: 10000, irnUsed: 847, apiCallsThisMonth: 1247, seatCount: 3, seatLimit: 5, state: "Maharashtra", mrr: 2999, joinedAt: "2023-01-01", lastActive: "2024-01-15", billingEmail: "billing@acmetech.com", contactName: "Chandrayee Singh", contactEmail: "chandrayee@acmetech.com", contactMobile: "9876543210", whiteLabel: false },
  { id: "t002", orgName: "Sharma & Associates", accountType: "accountant", plan: "growth", status: "active", gstinCount: 24, irnLimit: 10000, irnUsed: 1420, apiCallsThisMonth: 2103, seatCount: 4, seatLimit: 5, state: "Maharashtra", mrr: 2999, joinedAt: "2023-06-01", lastActive: "2024-01-15", billingEmail: "contact@sharma-associates.com", contactName: "CA Rohit Sharma", contactEmail: "rohit@sharma-associates.com", contactMobile: "9876543211", whiteLabel: false },
  { id: "t003", orgName: "TechSoft Solutions Pvt Ltd", accountType: "developer", plan: "growth", status: "active", gstinCount: 2, irnLimit: 10000, irnUsed: 1247, apiCallsThisMonth: 1835, seatCount: 2, seatLimit: 5, state: "Karnataka", mrr: 2999, joinedAt: "2023-11-01", lastActive: "2024-01-15", billingEmail: "billing@techsoft.com", contactName: "Amit Patel", contactEmail: "amit@techsoft.com", contactMobile: "9876543212", whiteLabel: false },
  { id: "t004", orgName: "Veritas Corp", accountType: "business", plan: "enterprise", status: "active", gstinCount: 5, irnLimit: 999999, irnUsed: 38000, apiCallsThisMonth: 8421, seatCount: 12, seatLimit: 999, state: "Tamil Nadu", mrr: 25000, joinedAt: "2023-03-20", lastActive: "2024-01-15", billingEmail: "finance@veritas.com", contactName: "Karthik R", contactEmail: "karthik@veritas.com", contactMobile: "9000012345", whiteLabel: true, partnerId: "p002" },
  { id: "t005", orgName: "Sunrise Traders Pvt Ltd", accountType: "business", plan: "starter", status: "active", gstinCount: 1, irnLimit: 1000, irnUsed: 18, apiCallsThisMonth: 24, seatCount: 1, seatLimit: 2, state: "Karnataka", mrr: 999, joinedAt: "2023-07-15", lastActive: "2024-01-14", billingEmail: "billing@sunrise.com", contactName: "Rajesh Kumar", contactEmail: "rajesh@sunrise.com", contactMobile: "9123456789", whiteLabel: false },
  { id: "t006", orgName: "Metro Retail Ltd", accountType: "business", plan: "growth", status: "suspended", gstinCount: 3, irnLimit: 10000, irnUsed: 4100, apiCallsThisMonth: 0, seatCount: 5, seatLimit: 5, state: "Delhi", mrr: 0, joinedAt: "2023-08-10", lastActive: "2024-01-10", billingEmail: "tax@metroretail.com", contactName: "Amit Verma", contactEmail: "amit@metroretail.com", contactMobile: "9988776655", whiteLabel: false },
  { id: "t007", orgName: "Nexus Trading Co", accountType: "business", plan: "free", status: "trial", gstinCount: 1, irnLimit: 100, irnUsed: 12, apiCallsThisMonth: 18, seatCount: 1, seatLimit: 1, state: "Uttar Pradesh", mrr: 0, joinedAt: "2024-01-14", lastActive: "2024-01-14", billingEmail: "vikash@nexus.com", contactName: "Vikash Yadav", contactEmail: "vikash@nexus.com", contactMobile: "9123456000", whiteLabel: false },
  { id: "t008", orgName: "Global Traders Pvt Ltd", accountType: "business", plan: "free", status: "trial", gstinCount: 1, irnLimit: 100, irnUsed: 0, apiCallsThisMonth: 0, seatCount: 1, seatLimit: 1, state: "Gujarat", mrr: 0, joinedAt: "2024-01-14", lastActive: "2024-01-14", billingEmail: "sneha@globaltraders.com", contactName: "Sneha Patel", contactEmail: "sneha@globaltraders.com", contactMobile: "9876512340", whiteLabel: false },
  { id: "t009", orgName: "DataFlow Systems", accountType: "developer", plan: "enterprise", status: "active", gstinCount: 8, irnLimit: 999999, irnUsed: 124000, apiCallsThisMonth: 42000, seatCount: 8, seatLimit: 999, state: "Telangana", mrr: 50000, joinedAt: "2023-02-15", lastActive: "2024-01-15", billingEmail: "ops@dataflow.com", contactName: "Suresh N", contactEmail: "suresh@dataflow.com", contactMobile: "9900012345", whiteLabel: true },
  { id: "t010", orgName: "QuickBooks India", accountType: "partner", plan: "enterprise", status: "active", gstinCount: 15, irnLimit: 999999, irnUsed: 85000, apiCallsThisMonth: 18000, seatCount: 6, seatLimit: 999, state: "Maharashtra", mrr: 75000, joinedAt: "2023-04-01", lastActive: "2024-01-15", billingEmail: "partners@quickbooks.in", contactName: "Rahul Mehta", contactEmail: "rahul@quickbooks.in", contactMobile: "9820012345", whiteLabel: true },
]

// ─── PRODUCTION APPLICATIONS ────────────────────────────────────────────────

export interface ProdApplication {
  id: string
  reference: string
  tenantId: string
  orgName: string
  gstin: string
  integrationType: string
  status: "pending_review" | "under_review" | "approved" | "rejected" | "info_requested"
  submittedAt: string
  reviewedAt?: string
  testCallCount: number
  testSuccessRate: number
  documents: { name: string; uploaded: boolean }[]
  spoc: { name: string; email: string; mobile: string; secondary?: { name: string; email: string; mobile: string } }
  staticIps: string[]
  testReport: boolean
  assignedTo?: string
  adminRemarks?: string
}

export const MOCK_PROD_APPS: ProdApplication[] = [
  { id: "pa1", reference: "PROD-APP-2024-0047", tenantId: "t003", orgName: "TechSoft Solutions Pvt Ltd", gstin: "29AABCU9603R1ZM", integrationType: "ERP", status: "under_review", submittedAt: "2024-01-12", testCallCount: 1247, testSuccessRate: 96.3, documents: [{ name: "GST Certificate", uploaded: true }, { name: "PAN Card", uploaded: true }, { name: "Incorporation Certificate", uploaded: true }], spoc: { name: "Amit Patel", email: "amit@techsoft.com", mobile: "9876543212", secondary: { name: "Priya Sharma", email: "priya@techsoft.com", mobile: "9123456789" } }, staticIps: ["103.21.244.0", "103.22.200.0"], testReport: true, assignedTo: "Admin Reviewer 1" },
  { id: "pa2", reference: "PROD-APP-2024-0048", tenantId: "t009", orgName: "DataFlow Systems", gstin: "36AAACD5678R1ZM", integrationType: "Custom", status: "pending_review", submittedAt: "2024-01-13", testCallCount: 892, testSuccessRate: 98.1, documents: [{ name: "GST Certificate", uploaded: true }, { name: "PAN Card", uploaded: true }, { name: "Incorporation Certificate", uploaded: false }], spoc: { name: "Suresh N", email: "suresh@dataflow.com", mobile: "9900012345" }, staticIps: ["49.205.12.34"], testReport: true },
  { id: "pa3", reference: "PROD-APP-2024-0049", tenantId: "t005", orgName: "Sunrise Traders Pvt Ltd", gstin: "29AAFCD5862R1ZR", integrationType: "Billing", status: "pending_review", submittedAt: "2024-01-14", testCallCount: 456, testSuccessRate: 94.2, documents: [{ name: "GST Certificate", uploaded: true }, { name: "PAN Card", uploaded: true }], spoc: { name: "Rajesh Kumar", email: "rajesh@sunrise.com", mobile: "9123456789" }, staticIps: ["180.151.24.10"], testReport: false },
  { id: "pa4", reference: "PROD-APP-2024-0046", tenantId: "t001", orgName: "ACME Technologies Pvt Ltd", gstin: "27AABCU9603R1ZM", integrationType: "ASP", status: "approved", submittedAt: "2024-01-05", reviewedAt: "2024-01-08", testCallCount: 2103, testSuccessRate: 99.1, documents: [{ name: "GST Certificate", uploaded: true }, { name: "PAN Card", uploaded: true }, { name: "Incorporation Certificate", uploaded: true }], spoc: { name: "Chandrayee Singh", email: "chandrayee@acmetech.com", mobile: "9876543210" }, staticIps: ["103.21.244.0"], testReport: true, assignedTo: "Super Admin", adminRemarks: "All documents verified. Integration is production-ready." },
  { id: "pa5", reference: "PROD-APP-2024-0045", tenantId: "t006", orgName: "Metro Retail Ltd", gstin: "07AAGFF2194N1Z1", integrationType: "GSP", status: "rejected", submittedAt: "2024-01-03", reviewedAt: "2024-01-06", testCallCount: 128, testSuccessRate: 76.5, documents: [{ name: "GST Certificate", uploaded: true }, { name: "PAN Card", uploaded: false }], spoc: { name: "Amit Verma", email: "amit@metroretail.com", mobile: "9988776655" }, staticIps: [], testReport: false, assignedTo: "Super Admin", adminRemarks: "Insufficient test calls (128 < 500 minimum). PAN card not uploaded. Test report missing." },
]

// ─── PLANS ───────────────────────────────────────────────────────────────────

export interface PlanConfig {
  id: string
  name: string
  price: number
  gstins: number
  irns: number
  seats: number
  tenants: number
  mrr: number
  features: string[]
}

export const MOCK_PLANS: PlanConfig[] = [
  { id: "free", name: "Free", price: 0, gstins: 1, irns: 100, seats: 1, tenants: 3, mrr: 0, features: ["1 GSTIN", "100 IRNs/mo", "Sandbox only", "Community support"] },
  { id: "starter", name: "Starter", price: 999, gstins: 3, irns: 1000, seats: 2, tenants: 4, mrr: 3996, features: ["3 GSTINs", "1,000 IRNs/mo", "Production access", "Email support"] },
  { id: "growth", name: "Growth", price: 2999, gstins: 25, irns: 10000, seats: 5, tenants: 5, mrr: 14995, features: ["25 GSTINs", "10,000 IRNs/mo", "Webhooks", "Priority support", "Analytics"] },
  { id: "enterprise", name: "Enterprise", price: 0, gstins: 999999, irns: 999999, seats: 999, tenants: 2, mrr: 150000, features: ["Unlimited GSTINs", "Unlimited IRNs", "Dedicated support", "Custom SLA", "On-premise option"] },
]

// ─── PLATFORM USERS ──────────────────────────────────────────────────────────

export interface PlatformUser {
  id: string
  name: string
  email: string
  role: "super_admin" | "operations" | "support" | "finance"
  tenantName?: string
  status: "active" | "invited" | "suspended"
  lastLogin: string
  joinedAt: string
  twoFactorEnabled: boolean
}

export const MOCK_PLATFORM_USERS: PlatformUser[] = [
  { id: "pu1", name: "Chandrayee Singh", email: "chandrayee@iapfsai.com", role: "super_admin", status: "active", lastLogin: "2024-01-15T10:30:00", joinedAt: "2023-01-01", twoFactorEnabled: true },
  { id: "pu2", name: "Rahul Mehta", email: "rahul@iapfsai.com", role: "operations", status: "active", lastLogin: "2024-01-15T09:00:00", joinedAt: "2023-03-15", twoFactorEnabled: true },
  { id: "pu3", name: "Sneha Patel", email: "sneha@iapfsai.com", role: "support", status: "active", lastLogin: "2024-01-14T16:20:00", joinedAt: "2023-06-01", twoFactorEnabled: false },
  { id: "pu4", name: "Vikram Singh", email: "vikram@iapfsai.com", role: "finance", status: "active", lastLogin: "2024-01-13T11:45:00", joinedAt: "2023-09-01", twoFactorEnabled: true },
  { id: "pu5", name: "Deepa Nair", email: "deepa@iapfsai.com", role: "support", status: "invited", lastLogin: "—", joinedAt: "2024-01-14", twoFactorEnabled: false },
]

// ─── AUDIT LOG ──────────────────────────────────────────────────────────────

export interface AdminAuditEntry {
  id: string
  timestamp: string
  actor: string
  action: string
  target: string
  details?: string
  ip: string
  severity: "info" | "warning" | "critical"
}

export const MOCK_ADMIN_AUDIT: AdminAuditEntry[] = [
  { id: "aa1", timestamp: "2024-01-15T10:30:00", actor: "Chandrayee Singh", action: "Approved Production App", target: "PROD-APP-2024-0046 (ACME Technologies)", details: "All documents verified, integration production-ready", ip: "103.21.244.0", severity: "info" },
  { id: "aa2", timestamp: "2024-01-15T09:00:00", actor: "Rahul Mehta", action: "Suspended Tenant", target: "Metro Retail Ltd", details: "Payment failure — 3 overdue invoices", ip: "103.21.244.1", severity: "warning" },
  { id: "aa3", timestamp: "2024-01-14T16:20:00", actor: "Sneha Patel", action: "Impersonated User", target: "Chandrayee Singh (ACME Technologies)", details: "Support ticket TK-2024-001", ip: "103.21.244.2", severity: "critical" },
  { id: "aa4", timestamp: "2024-01-14T14:00:00", actor: "Rahul Mehta", action: "Changed Plan", target: "Sunrise Traders → Starter", details: "Manual upgrade from Free", ip: "103.21.244.1", severity: "info" },
  { id: "aa5", timestamp: "2024-01-13T11:45:00", actor: "Vikram Singh", action: "Manual Adjustment", target: "Veritas Corp invoice INV-2023-045", details: "₹5,000 credit applied for SLA breach", ip: "103.21.244.3", severity: "warning" },
  { id: "aa6", timestamp: "2024-01-13T09:00:00", actor: "Chandrayee Singh", action: "Rejected Production App", target: "PROD-APP-2024-0045 (Metro Retail)", details: "Insufficient test calls, missing documents", ip: "103.21.244.0", severity: "info" },
  { id: "aa7", timestamp: "2024-01-12T15:30:00", actor: "Chandrayee Singh", action: "Updated API Config", target: "GSP Provider: IRIS Business Services", details: "Endpoint URL updated", ip: "103.21.244.0", severity: "info" },
  { id: "aa8", timestamp: "2024-01-12T10:00:00", actor: "Rahul Mehta", action: "Created Partner", target: "QuickBooks India", details: "Reseller agreement signed", ip: "103.21.244.1", severity: "info" },
]

// ─── PARTNERS ─────────────────────────────────────────────────────────────────

export interface Partner {
  id: string
  name: string
  type: "reseller" | "white_label"
  status: "active" | "pending" | "suspended"
  contactName: string
  contactEmail: string
  contactMobile: string
  customDomain?: string
  subTenants: number
  mrr: number
  commissionRate: number
  commissionThisMonth: number
  branding: { logo: boolean; colors: boolean; domain: boolean }
  joinedAt: string
}

export const MOCK_PARTNERS: Partner[] = [
  { id: "p001", name: "QuickBooks India", type: "reseller", status: "active", contactName: "Rahul Mehta", contactEmail: "rahul@quickbooks.in", contactMobile: "9820012345", subTenants: 12, mrr: 75000, commissionRate: 15, commissionThisMonth: 11250, branding: { logo: true, colors: true, domain: false }, joinedAt: "2023-04-01" },
  { id: "p002", name: "DataFlow Systems", type: "white_label", status: "active", contactName: "Suresh N", contactEmail: "suresh@dataflow.com", contactMobile: "9900012345", customDomain: "gst.dataflow.com", subTenants: 3, mrr: 50000, commissionRate: 20, commissionThisMonth: 10000, branding: { logo: true, colors: true, domain: true }, joinedAt: "2023-02-15" },
  { id: "p003", name: "TaxPro Solutions", type: "reseller", status: "pending", contactName: "Karthik R", contactEmail: "karthik@taxpro.com", contactMobile: "9000012345", subTenants: 0, mrr: 0, commissionRate: 12, commissionThisMonth: 0, branding: { logo: false, colors: false, domain: false }, joinedAt: "2024-01-10" },
]

// ─── SYSTEM HEALTH ──────────────────────────────────────────────────────────

export interface ServiceHealth {
  name: string
  status: "operational" | "degraded" | "offline"
  uptime30d: number
  avgResponseMs: number
  lastIncident?: string
}

export const MOCK_SYSTEM_HEALTH: ServiceHealth[] = [
  { name: "Authentication API", status: "operational", uptime30d: 99.99, avgResponseMs: 189 },
  { name: "IRN Generation API", status: "operational", uptime30d: 99.95, avgResponseMs: 1247 },
  { name: "GSTIN Lookup API", status: "operational", uptime30d: 99.87, avgResponseMs: 423 },
  { name: "E-Way Bill API", status: "degraded", uptime30d: 97.12, avgResponseMs: 2100, lastIncident: "2024-01-14 — High latency due to GSTN outage" },
  { name: "Database (Primary)", status: "operational", uptime30d: 100, avgResponseMs: 12 },
  { name: "Job Queue", status: "operational", uptime30d: 99.99, avgResponseMs: 45 },
  { name: "Webhook Dispatcher", status: "operational", uptime30d: 99.97, avgResponseMs: 234 },
  { name: "File Storage (S3)", status: "operational", uptime30d: 100, avgResponseMs: 89 },
]

// ─── SUPPORT TICKETS ─────────────────────────────────────────────────────────

export interface AdminTicket {
  id: string
  ticketId: string
  subject: string
  tenantName: string
  priority: "low" | "medium" | "high" | "urgent"
  status: "open" | "in_progress" | "resolved" | "closed"
  category: string
  createdAt: string
  assignedTo?: string
}

export const MOCK_TICKETS: AdminTicket[] = [
  { id: "tk1", ticketId: "TKT-2024-001", subject: "API authentication error", tenantName: "TechSoft Solutions", priority: "high", status: "in_progress", category: "Technical", createdAt: "2024-01-14", assignedTo: "Sneha Patel" },
  { id: "tk2", ticketId: "TKT-2024-002", subject: "IRN generation timeout", tenantName: "ACME Technologies", priority: "medium", status: "open", category: "Technical", createdAt: "2024-01-13" },
  { id: "tk3", ticketId: "TKT-2024-003", subject: "Production access approval delay", tenantName: "Sunrise Traders", priority: "low", status: "resolved", category: "Account", createdAt: "2024-01-10", assignedTo: "Rahul Mehta" },
  { id: "tk4", ticketId: "TKT-2024-004", subject: "Invoice data mismatch in GSTR-2B", tenantName: "Veritas Corp", priority: "urgent", status: "open", category: "Data", createdAt: "2024-01-15" },
]

// ─── API PROVIDER CONFIG ─────────────────────────────────────────────────────

export interface ApiProvider {
  id: string
  name: string
  type: "GSP" | "ASP" | "IRP"
  status: "active" | "inactive"
  endpoint: string
  tenantsUsing: number
  configuredAt: string
}

export const MOCK_API_PROVIDERS: ApiProvider[] = [
  { id: "ap1", name: "IRIS Business Services Limited", type: "GSP", status: "active", endpoint: "https://api.irisgst.com/gsp/v1", tenantsUsing: 6, configuredAt: "2023-01-01" },
  { id: "ap2", name: "NSDL e-Governance Infrastructure", type: "GSP", status: "active", endpoint: "https://api.nsdl.co.in/gsp/v1", tenantsUsing: 2, configuredAt: "2023-02-01" },
  { id: "ap3", name: "Cygnet Infotech Private Limited", type: "ASP", status: "active", endpoint: "https://api.cygnet.asp/v1", tenantsUsing: 1, configuredAt: "2023-03-01" },
  { id: "ap4", name: "WeP Solutions Ltd", type: "GSP", status: "inactive", endpoint: "https://api.wepgst.com/v1", tenantsUsing: 0, configuredAt: "2023-04-01" },
]
