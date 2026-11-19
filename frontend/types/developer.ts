// Developer workspace domain types

export type ApiMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
export type LogStatus = "success" | "error" | "timeout"
export type CredentialEnv = "sandbox" | "production"
export type ProductionAppStatus =
  | "not_started"
  | "draft"
  | "submitted"
  | "under_review"
  | "additional_info_required"
  | "approved"
  | "rejected"
export type WebhookStatus = "active" | "paused" | "failed"
export type DeliveryStatus = "delivered" | "failed" | "retrying"

// ─── CREDENTIALS ─────────────────────────────────────────────────────────────

export interface ApiCredential {
  id: string
  environment: CredentialEnv
  clientId: string
  clientSecret: string   // always masked in UI; full value never shown except on creation
  portalId: string
  status: "active" | "inactive" | "expired"
  createdAt: string
  lastUsedAt?: string
  expiresAt?: string
  createdBy: string
}

// ─── SANDBOX GSTIN ───────────────────────────────────────────────────────────

export interface SandboxGSTIN {
  id: string
  gstin: string
  type: "dummy" | "real"
  tradeName: string
  state: string
  stateCode: string
  username?: string        // IRP username
  otpVerified: boolean
  irpConfigured: boolean
  apiAccessEnabled: boolean
  createdAt: string
  lastUsed?: string
}

// ─── API LOG ─────────────────────────────────────────────────────────────────

export interface ApiLog {
  id: string
  requestId: string
  environment: CredentialEnv
  method: ApiMethod
  endpoint: string
  statusCode: number
  responseTimeMs: number
  requestBody?: Record<string, unknown>
  responseBody?: Record<string, unknown>
  requestHeaders?: Record<string, string>
  responseHeaders?: Record<string, string>
  errorCode?: string
  errorMessage?: string
  gstin?: string
  timestamp: string
  clientIp?: string
}

// ─── WEBHOOK ─────────────────────────────────────────────────────────────────

export type WebhookEvent =
  | "irn.generated"
  | "irn.cancelled"
  | "ewb.generated"
  | "ewb.cancelled"
  | "gstin.verified"
  | "production.approved"
  | "production.rejected"

export interface Webhook {
  id: string
  url: string
  description?: string
  events: WebhookEvent[]
  status: WebhookStatus
  secret: string         // masked
  createdAt: string
  lastTriggeredAt?: string
  successCount: number
  failureCount: number
}

export interface WebhookDelivery {
  id: string
  webhookId: string
  event: WebhookEvent
  status: DeliveryStatus
  httpStatus?: number
  responseTimeMs?: number
  timestamp: string
  payload: Record<string, unknown>
  responseBody?: string
  error?: string
}

// ─── PRODUCTION APPLICATION ──────────────────────────────────────────────────

export interface ProductionApplication {
  id: string
  referenceNumber: string
  status: ProductionAppStatus
  // Step 1 — User info
  organisationName: string
  gstin: string
  integrationType: "ERP" | "ASP" | "GSP" | "Billing" | "Custom"
  // Step 2 — KYC
  gstCertificateUrl?: string
  panCardUrl?: string
  incorporationCertUrl?: string
  // Step 3 — SPOC
  primarySpocName: string
  primarySpocEmail: string
  primarySpocMobile: string
  secondarySpocName?: string
  secondarySpocEmail?: string
  secondarySpocMobile?: string
  // Step 4 — Static IPs
  staticIps: string[]
  // Step 5 — Test report
  testReportUrl?: string
  testCallCount: number
  testSuccessRate: number
  // Audit
  submittedAt?: string
  reviewedAt?: string
  approvedAt?: string
  rejectedAt?: string
  rejectionReason?: string
  adminRemarks?: string
  createdAt: string
}

// ─── ANALYTICS ───────────────────────────────────────────────────────────────

export interface ApiUsagePoint {
  date: string
  total: number
  success: number
  errors: number
  avgLatencyMs: number
}

export interface EndpointUsage {
  endpoint: string
  method: ApiMethod
  calls: number
  avgLatencyMs: number
  errorRate: number
}

// ─── DOC STRUCTURE ───────────────────────────────────────────────────────────

export interface DocEndpoint {
  id: string
  method: ApiMethod
  path: string
  title: string
  description: string
  authRequired: boolean
  requestParams?: { name: string; type: string; required: boolean; description: string }[]
  requestBody?: Record<string, unknown>
  responseBody?: Record<string, unknown>
  errorCodes?: { code: string; message: string; resolution: string }[]
  curlExample?: string
  jsExample?: string
  pythonExample?: string
}

export interface DocSection {
  id: string
  title: string
  description: string
  endpoints?: DocEndpoint[]
}
