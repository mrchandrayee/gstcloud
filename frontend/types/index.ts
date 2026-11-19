export type Environment = "sandbox" | "production"

export type UserType = "taxpayer" | "intermediary" | "ecommerce_operator"

export type Status = "active" | "pending" | "inactive" | "verified" | "failed" | "disabled"

export type ApiStatus = "success" | "failed" | "pending" | "error"

export interface User {
  id: string
  name: string
  email: string
  mobile: string
  role: string
  status: Status
  avatar?: string
  lastLogin?: Date
  createdAt: Date
}

export interface Organisation {
  id: string
  name: string
  gstin?: string
  email: string
  mobile: string
  address: string
  city: string
  state: string
  pincode: string
  website?: string
  logo?: string
  createdAt: Date
}

export interface GSTIN {
  id: string
  gstin: string
  legalName: string
  tradeName: string
  state: string
  stateCode: string
  registrationDate: string
  taxpayerType: string
  status: Status
  environment: Environment
  apiStatus: Status
  email: string
  mobile: string
  address: string
  pincode: string
  pan: string
  lastActivity?: Date
  createdAt: Date
  verifiedAt?: Date
}

export interface Invoice {
  id: string
  invoiceNumber: string
  invoiceDate: string
  gstin: string
  documentType: string
  irn?: string
  ackNo?: string
  ackDate?: string
  supplierGstin: string
  supplierName: string
  buyerGstin: string
  buyerName: string
  totalAmount: number
  taxableAmount: number
  cgstAmount: number
  sgstAmount: number
  igstAmount: number
  status: "generated" | "cancelled" | "failed" | "pending"
  environment: Environment
  cancelledAt?: Date
  cancelReason?: string
  createdAt: Date
  items: InvoiceItem[]
}

export interface InvoiceItem {
  id: string
  description: string
  hsnCode: string
  quantity: number
  unit: string
  unitPrice: number
  discount: number
  taxableAmount: number
  gstRate: number
  cgstAmount: number
  sgstAmount: number
  igstAmount: number
  totalAmount: number
}

export interface EWayBill {
  id: string
  ewbNo: string
  irn?: string
  gstin: string
  documentNumber: string
  documentDate: string
  fromPlace: string
  toPlace: string
  vehicleNumber?: string
  transporterName?: string
  distance: number
  status: Status
  validUntil: Date
  generatedAt: Date
}

export interface ApiLog {
  id: string
  requestId: string
  endpoint: string
  method: string
  gstin?: string
  status: number
  responseTime: number
  environment: Environment
  timestamp: Date
  request?: any
  response?: any
  error?: string
}

export interface Credential {
  id: string
  clientId: string
  clientSecret: string
  portalId?: string
  environment: Environment
  status: Status
  createdAt: Date
  lastUsed?: Date
  expiresAt?: Date
}

export interface ApiAccess {
  id: string
  gstin: string
  gsp: string
  asp?: string
  duration: number
  status: Status
  startDate: Date
  expiryDate: Date
  createdAt: Date
}

export interface ProductionApplication {
  id: string
  referenceNumber: string
  organisationId: string
  status: "draft" | "submitted" | "under_review" | "approved" | "rejected" | "additional_info_required"
  gstCertificate?: string
  panCard?: string
  incorporationCertificate?: string
  primarySpocName: string
  primarySpocEmail: string
  primarySpocMobile: string
  secondarySpocName?: string
  secondarySpocEmail?: string
  secondarySpocMobile?: string
  staticIps: string[]
  testReport?: string
  remarks?: string
  submittedAt?: Date
  approvedAt?: Date
  rejectedAt?: Date
  createdAt: Date
}

export interface Notification {
  id: string
  type: "info" | "success" | "warning" | "error"
  title: string
  message: string
  read: boolean
  link?: string
  createdAt: Date
}

export interface DashboardStats {
  totalGstins: number
  activeGstins: number
  pendingGstins: number
  irnsGenerated: number
  irnsToday: number
  irnsThisMonth: number
  apiRequests: number
  apiRequestsToday: number
  apiRequestsThisMonth: number
  apiSuccessRate: number
  failedRequests: number
  ewayBills: number
}

export interface ApiUsageMetrics {
  date: string
  successful: number
  failed: number
  pending: number
}

export interface SandboxGSTIN {
  id: string
  gstin: string
  tradeName: string
  testType: "dummy" | "valid"
  username: string
  otpStatus: Status
  irpCredentialsStatus: Status
  apiAccessStatus: Status
  createdAt: Date
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  permissions: string[]
  status: Status
  invitedAt?: Date
  joinedAt?: Date
  lastActive?: Date
}

export interface SupportTicket {
  id: string
  ticketId: string
  subject: string
  category: string
  priority: "low" | "medium" | "high" | "urgent"
  status: "open" | "in_progress" | "resolved" | "closed"
  description: string
  createdBy: string
  assignedTo?: string
  createdAt: Date
  updatedAt: Date
  resolvedAt?: Date
}
