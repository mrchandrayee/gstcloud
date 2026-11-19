// Business workspace domain types

export type InvoiceType = "sales" | "purchase" | "credit_note" | "debit_note"
export type InvoiceStatus = "draft" | "submitted" | "irn_generated" | "cancelled" | "failed"
export type EWBStatus = "active" | "cancelled" | "expired" | "extended"
export type GSTRate = 0 | 0.1 | 0.25 | 1 | 1.5 | 3 | 5 | 7.5 | 12 | 18 | 28
export type BusinessRole = "owner" | "admin" | "accountant" | "viewer"
export type MemberStatus = "active" | "invited" | "inactive"

// ─── GSTIN ──────────────────────────────────────────────────────────────────

export interface BusinessGSTIN {
  id: string
  gstin: string
  legalName: string
  tradeName: string
  registrationType: "Regular" | "Composition" | "SEZ" | "ISD"
  stateCode: string
  state: string
  address: string
  pincode: string
  email: string
  mobile: string
  status: "active" | "pending_otp" | "inactive" | "suspended"
  irpCredentials?: { username: string; configured: boolean }
  apiAccess: boolean
  gspName?: string
  addedAt: string
  verifiedAt?: string
  lastActivity?: string
}

// ─── INVOICE ────────────────────────────────────────────────────────────────

export interface InvoiceItem {
  id: string
  description: string
  hsnSac: string
  quantity: number
  unit: string
  unitPrice: number
  discount: number
  taxableAmount: number
  gstRate: GSTRate
  cgst: number
  sgst: number
  igst: number
  cess: number
  total: number
}

export interface Party {
  gstin?: string
  legalName: string
  tradeName?: string
  address: string
  city: string
  state: string
  stateCode: string
  pincode: string
  email?: string
  mobile?: string
  pan?: string
}

export interface Invoice {
  id: string
  orgId: string
  invoiceType: InvoiceType
  documentType: "INV" | "CRN" | "DBN" | "BIL"
  invoiceNumber: string
  invoiceDate: string
  supplyType: "B2B" | "B2C" | "B2BUR" | "SEZWP" | "SEZWOP" | "EXP"
  reverseCharge: boolean
  placeOfSupply: string
  placeOfSupplyCode: string
  fromGstinId: string
  fromGstin: string
  fromName: string
  buyer: Party
  items: InvoiceItem[]
  taxableAmount: number
  totalCgst: number
  totalSgst: number
  totalIgst: number
  totalCess: number
  roundOff: number
  grandTotal: number
  status: InvoiceStatus
  irn?: string
  ackNo?: string
  ackDate?: string
  signedQrCode?: string
  cancelReason?: string
  cancelledAt?: string
  referenceInvoiceId?: string  // for credit/debit notes
  createdAt: string
  updatedAt: string
  createdBy: string
  environment: "sandbox" | "production"
}

// ─── E-WAY BILL ─────────────────────────────────────────────────────────────

export interface EWayBill {
  id: string
  orgId: string
  ewbNumber?: string
  invoiceId?: string
  invoiceNumber: string
  invoiceDate: string
  fromGstin: string
  fromName: string
  fromAddress: string
  fromState: string
  fromPincode: string
  toGstin?: string
  toName: string
  toAddress: string
  toState: string
  toPincode: string
  transporterName?: string
  transporterId?: string
  vehicleNumber?: string
  vehicleType?: "Regular" | "Over Dimensional Cargo (ODC)"
  transportMode: "1" | "2" | "3" | "4"  // Road/Rail/Air/Ship
  distance: number
  documentType: "Tax Invoice" | "Bill of Supply" | "Delivery Challan" | "Credit Note"
  documentNumber: string
  documentDate: string
  totalValue: number
  status: EWBStatus
  validFrom?: string
  validUntil?: string
  generatedAt?: string
  cancelledAt?: string
  cancelReason?: string
  environment: "sandbox" | "production"
}

// ─── TEAM ───────────────────────────────────────────────────────────────────

export interface TeamMember {
  id: string
  orgId: string
  userId: string
  name: string
  email: string
  mobile?: string
  role: BusinessRole
  status: MemberStatus
  invitedAt: string
  joinedAt?: string
  lastActive?: string
  permissions: string[]
}

// ─── REPORTS ────────────────────────────────────────────────────────────────

export interface ReportSummary {
  period: string
  gstinId: string
  gstin: string
  totalInvoices: number
  totalValue: number
  totalTaxableAmount: number
  totalCgst: number
  totalSgst: number
  totalIgst: number
  totalCess: number
  totalTax: number
  cancelledInvoices: number
  ewayBills: number
  irnsGenerated: number
}

// ─── COMPANY / SETTINGS ─────────────────────────────────────────────────────

export interface CompanyProfile {
  id: string
  legalName: string
  tradeName: string
  pan: string
  cin?: string
  gstin: string
  registrationDate: string
  businessType: string
  industry: string
  address: string
  city: string
  state: string
  stateCode: string
  pincode: string
  email: string
  mobile: string
  website?: string
  logoUrl?: string
}
