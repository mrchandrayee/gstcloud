/**
 * MOCK DATA — Business Workspace
 * All data is simulated. No real GST API calls are made.
 * IRN generation shown here is for UI demonstration only.
 */

import {
  BusinessGSTIN, Invoice, EWayBill, TeamMember,
  ReportSummary, CompanyProfile, InvoiceItem, Party
} from "@/types/business"

// ─── COMPANY ────────────────────────────────────────────────────────────────

export const MOCK_COMPANY: CompanyProfile = {
  id: "org_biz_001",
  legalName: "ACME Technologies Private Limited",
  tradeName: "ACME Tech",
  pan: "AABCU9603R",
  cin: "U72200MH2020PTC123456",
  gstin: "27AABCU9603R1ZM",
  registrationDate: "2020-04-15",
  businessType: "Private Limited",
  industry: "Technology",
  address: "123 Business Park, Andheri East",
  city: "Mumbai",
  state: "Maharashtra",
  stateCode: "27",
  pincode: "400069",
  email: "accounts@acmetech.com",
  mobile: "9876543210",
  website: "https://acmetech.com",
}

// ─── GSTINs ─────────────────────────────────────────────────────────────────

export const MOCK_GSTINS: BusinessGSTIN[] = [
  {
    id: "gstin_001",
    gstin: "27AABCU9603R1ZM",
    legalName: "ACME Technologies Private Limited",
    tradeName: "ACME Tech",
    registrationType: "Regular",
    stateCode: "27",
    state: "Maharashtra",
    address: "123 Business Park, Andheri East, Mumbai",
    pincode: "400069",
    email: "accounts@acmetech.com",
    mobile: "9876543210",
    status: "active",
    irpCredentials: { username: "ACME_MH_001", configured: true },
    apiAccess: true,
    gspName: "IRIS Business Services",
    addedAt: "2024-01-01",
    verifiedAt: "2024-01-02",
    lastActivity: "2024-01-15",
  },
  {
    id: "gstin_002",
    gstin: "29AABCU9603R1Z0",
    legalName: "ACME Technologies Private Limited",
    tradeName: "ACME Tech — Karnataka Branch",
    registrationType: "Regular",
    stateCode: "29",
    state: "Karnataka",
    address: "456 Tech Park, Whitefield, Bangalore",
    pincode: "560066",
    email: "ka.accounts@acmetech.com",
    mobile: "9123456780",
    status: "pending_otp",
    apiAccess: false,
    addedAt: "2024-01-10",
  },
]

// ─── PARTIES ─────────────────────────────────────────────────────────────────

const PARTY_TECH: Party = {
  gstin: "29AAFCD5862R1ZR",
  legalName: "Tech Solutions India LLP",
  tradeName: "TechSolv",
  address: "789 Innovation Hub, Whitefield",
  city: "Bangalore",
  state: "Karnataka",
  stateCode: "29",
  pincode: "560066",
  email: "billing@techsolutions.in",
  mobile: "9123456789",
}

const PARTY_GLOBAL: Party = {
  gstin: "07AAGFF2194N1Z1",
  legalName: "Global Traders Private Limited",
  tradeName: "Global Traders",
  address: "12 Connaught Place",
  city: "New Delhi",
  state: "Delhi",
  stateCode: "07",
  pincode: "110001",
  email: "accounts@globaltraders.com",
  mobile: "9988776655",
}

const PARTY_SUNRISE: Party = {
  gstin: "24AABCG1234R1ZP",
  legalName: "Sunrise Enterprises Private Limited",
  tradeName: "Sunrise Corp",
  address: "55 Ring Road, Navrangpura",
  city: "Ahmedabad",
  state: "Gujarat",
  stateCode: "24",
  pincode: "380009",
}

const PARTY_METRO: Party = {
  gstin: "27AAACM1234R1ZC",
  legalName: "Metro Retail Limited",
  tradeName: "Metro Retail",
  address: "77 LBS Marg, Kurla",
  city: "Mumbai",
  state: "Maharashtra",
  stateCode: "27",
  pincode: "400070",
}

// ─── HELPER ──────────────────────────────────────────────────────────────────

function makeItem(
  id: string, desc: string, hsn: string,
  qty: number, unit: string, rate: number,
  gstRate: 0 | 5 | 12 | 18 | 28, intraState: boolean
): InvoiceItem {
  const taxable = +(qty * rate - 0).toFixed(2)
  const tax = +(taxable * gstRate / 100).toFixed(2)
  const half = +(tax / 2).toFixed(2)
  return {
    id, description: desc, hsnSac: hsn,
    quantity: qty, unit, unitPrice: rate,
    discount: 0, taxableAmount: taxable,
    gstRate, cgst: intraState ? half : 0,
    sgst: intraState ? half : 0,
    igst: intraState ? 0 : tax,
    cess: 0, total: +(taxable + tax).toFixed(2),
  }
}

// ─── INVOICES ────────────────────────────────────────────────────────────────

export const MOCK_INVOICES: Invoice[] = [
  {
    id: "inv_001",
    orgId: "org_biz_001",
    invoiceType: "sales",
    documentType: "INV",
    invoiceNumber: "ACME/2024/INV/001",
    invoiceDate: "2024-01-15",
    supplyType: "B2B",
    reverseCharge: false,
    placeOfSupply: "Karnataka",
    placeOfSupplyCode: "29",
    fromGstinId: "gstin_001",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Private Limited",
    buyer: PARTY_TECH,
    items: [
      makeItem("i1", "Software License — Annual", "998313", 10, "NOS", 10000, 18, false),
      makeItem("i2", "Implementation Services", "998314", 5, "NOS", 8000, 18, false),
    ],
    taxableAmount: 140000,
    totalCgst: 0, totalSgst: 0, totalIgst: 25200,
    totalCess: 0, roundOff: 0, grandTotal: 165200,
    status: "irn_generated",
    irn: "2f8e6c9a7b1d4e3f5c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f",
    ackNo: "112024001234567",
    ackDate: "2024-01-15T10:30:00",
    signedQrCode: "mock_qr_data_001",
    createdAt: "2024-01-15T10:25:00",
    updatedAt: "2024-01-15T10:30:00",
    createdBy: "Chandrayee Singh",
    environment: "production",
  },
  {
    id: "inv_002",
    orgId: "org_biz_001",
    invoiceType: "sales",
    documentType: "INV",
    invoiceNumber: "ACME/2024/INV/002",
    invoiceDate: "2024-01-14",
    supplyType: "B2B",
    reverseCharge: false,
    placeOfSupply: "Delhi",
    placeOfSupplyCode: "07",
    fromGstinId: "gstin_001",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Private Limited",
    buyer: PARTY_GLOBAL,
    items: [
      makeItem("i3", "Hardware Equipment", "847330", 2, "NOS", 25000, 18, false),
    ],
    taxableAmount: 50000,
    totalCgst: 0, totalSgst: 0, totalIgst: 9000,
    totalCess: 0, roundOff: 0, grandTotal: 59000,
    status: "irn_generated",
    irn: "3a7f5d8b2e4c9a1b0f6e7d8c9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b",
    ackNo: "112024001234568",
    ackDate: "2024-01-14T14:20:00",
    signedQrCode: "mock_qr_data_002",
    createdAt: "2024-01-14T14:15:00",
    updatedAt: "2024-01-14T14:20:00",
    createdBy: "Priya Sharma",
    environment: "production",
  },
  {
    id: "inv_003",
    orgId: "org_biz_001",
    invoiceType: "sales",
    documentType: "INV",
    invoiceNumber: "ACME/2024/INV/003",
    invoiceDate: "2024-01-13",
    supplyType: "B2B",
    reverseCharge: false,
    placeOfSupply: "Maharashtra",
    placeOfSupplyCode: "27",
    fromGstinId: "gstin_001",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Private Limited",
    buyer: PARTY_METRO,
    items: [
      makeItem("i4", "Consulting Services", "998314", 3, "NOS", 15000, 18, true),
    ],
    taxableAmount: 45000,
    totalCgst: 4050, totalSgst: 4050, totalIgst: 0,
    totalCess: 0, roundOff: 0, grandTotal: 53100,
    status: "cancelled",
    cancelReason: "Data entry error — wrong buyer GSTIN",
    cancelledAt: "2024-01-13T16:00:00",
    createdAt: "2024-01-13T09:00:00",
    updatedAt: "2024-01-13T16:00:00",
    createdBy: "Chandrayee Singh",
    environment: "production",
  },
  {
    id: "inv_004",
    orgId: "org_biz_001",
    invoiceType: "sales",
    documentType: "INV",
    invoiceNumber: "ACME/2024/INV/004",
    invoiceDate: "2024-01-12",
    supplyType: "B2B",
    reverseCharge: false,
    placeOfSupply: "Gujarat",
    placeOfSupplyCode: "24",
    fromGstinId: "gstin_001",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Private Limited",
    buyer: PARTY_SUNRISE,
    items: [
      makeItem("i5", "Cloud Infrastructure Services", "998315", 1, "MON", 72000, 18, false),
    ],
    taxableAmount: 72000,
    totalCgst: 0, totalSgst: 0, totalIgst: 12960,
    totalCess: 0, roundOff: 0, grandTotal: 84960,
    status: "irn_generated",
    irn: "9c3f2a7b1e5d4c8a0b6f9e2d3c4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a",
    ackNo: "112024001234569",
    ackDate: "2024-01-12T11:00:00",
    createdAt: "2024-01-12T10:55:00",
    updatedAt: "2024-01-12T11:00:00",
    createdBy: "Priya Sharma",
    environment: "production",
  },
  {
    id: "inv_005",
    orgId: "org_biz_001",
    invoiceType: "sales",
    documentType: "CRN",
    invoiceNumber: "ACME/2024/CRN/001",
    invoiceDate: "2024-01-11",
    supplyType: "B2B",
    reverseCharge: false,
    placeOfSupply: "Karnataka",
    placeOfSupplyCode: "29",
    fromGstinId: "gstin_001",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Private Limited",
    buyer: PARTY_TECH,
    items: [
      makeItem("i6", "Service Reversal — Jan 2024", "998313", 1, "NOS", 5000, 18, false),
    ],
    taxableAmount: 5000,
    totalCgst: 0, totalSgst: 0, totalIgst: 900,
    totalCess: 0, roundOff: 0, grandTotal: 5900,
    status: "irn_generated",
    irn: "1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c",
    ackNo: "112024001234570",
    ackDate: "2024-01-11T15:00:00",
    referenceInvoiceId: "inv_001",
    createdAt: "2024-01-11T14:50:00",
    updatedAt: "2024-01-11T15:00:00",
    createdBy: "Chandrayee Singh",
    environment: "production",
  },
  {
    id: "inv_006",
    orgId: "org_biz_001",
    invoiceType: "sales",
    documentType: "INV",
    invoiceNumber: "ACME/2024/INV/005",
    invoiceDate: "2024-01-10",
    supplyType: "B2B",
    reverseCharge: false,
    placeOfSupply: "Maharashtra",
    placeOfSupplyCode: "27",
    fromGstinId: "gstin_001",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Private Limited",
    buyer: PARTY_METRO,
    items: [
      makeItem("i7", "Annual Maintenance Contract", "998314", 1, "YR", 120000, 18, true),
    ],
    taxableAmount: 120000,
    totalCgst: 10800, totalSgst: 10800, totalIgst: 0,
    totalCess: 0, roundOff: 0, grandTotal: 141600,
    status: "draft",
    createdAt: "2024-01-10T09:00:00",
    updatedAt: "2024-01-10T09:00:00",
    createdBy: "Priya Sharma",
    environment: "production",
  },
]

// ─── E-WAY BILLS ─────────────────────────────────────────────────────────────

export const MOCK_EWAY_BILLS: EWayBill[] = [
  {
    id: "ewb_001",
    orgId: "org_biz_001",
    ewbNumber: "351234567890",
    invoiceId: "inv_001",
    invoiceNumber: "ACME/2024/INV/001",
    invoiceDate: "2024-01-15",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Pvt Ltd",
    fromAddress: "123 Business Park, Andheri East",
    fromState: "Maharashtra",
    fromPincode: "400069",
    toGstin: "29AAFCD5862R1ZR",
    toName: "Tech Solutions India LLP",
    toAddress: "789 Innovation Hub, Whitefield",
    toState: "Karnataka",
    toPincode: "560066",
    transporterName: "Express Cargo Ltd",
    vehicleNumber: "MH02AB1234",
    vehicleType: "Regular",
    transportMode: "1",
    distance: 980,
    documentType: "Tax Invoice",
    documentNumber: "ACME/2024/INV/001",
    documentDate: "2024-01-15",
    totalValue: 165200,
    status: "active",
    validFrom: "2024-01-15T10:35:00",
    validUntil: "2024-01-19T23:59:59",
    generatedAt: "2024-01-15T10:35:00",
    environment: "production",
  },
  {
    id: "ewb_002",
    orgId: "org_biz_001",
    ewbNumber: "351234567891",
    invoiceId: "inv_002",
    invoiceNumber: "ACME/2024/INV/002",
    invoiceDate: "2024-01-14",
    fromGstin: "27AABCU9603R1ZM",
    fromName: "ACME Technologies Pvt Ltd",
    fromAddress: "123 Business Park, Andheri East",
    fromState: "Maharashtra",
    fromPincode: "400069",
    toGstin: "07AAGFF2194N1Z1",
    toName: "Global Traders Private Limited",
    toAddress: "12 Connaught Place",
    toState: "Delhi",
    toPincode: "110001",
    transporterName: "Swift Transport",
    vehicleNumber: "MH04CD5678",
    vehicleType: "Regular",
    transportMode: "1",
    distance: 1420,
    documentType: "Tax Invoice",
    documentNumber: "ACME/2024/INV/002",
    documentDate: "2024-01-14",
    totalValue: 59000,
    status: "expired",
    validFrom: "2024-01-14T14:25:00",
    validUntil: "2024-01-19T23:59:59",
    generatedAt: "2024-01-14T14:25:00",
    environment: "production",
  },
]

// ─── TEAM ─────────────────────────────────────────────────────────────────────

export const MOCK_TEAM: TeamMember[] = [
  {
    id: "mem_biz_001",
    orgId: "org_biz_001",
    userId: "usr_001",
    name: "Chandrayee Singh",
    email: "chandrayee@acmetech.com",
    mobile: "9876543210",
    role: "owner",
    status: "active",
    invitedAt: "2024-01-01",
    joinedAt: "2024-01-01",
    lastActive: "2024-01-15T10:30:00",
    permissions: ["*"],
  },
  {
    id: "mem_biz_002",
    orgId: "org_biz_001",
    userId: "usr_002",
    name: "Priya Sharma",
    email: "priya.sharma@acmetech.com",
    mobile: "9876543211",
    role: "accountant",
    status: "active",
    invitedAt: "2024-01-05",
    joinedAt: "2024-01-06",
    lastActive: "2024-01-14T16:20:00",
    permissions: ["create_invoice", "view_invoice", "create_ewb", "view_reports"],
  },
  {
    id: "mem_biz_003",
    orgId: "org_biz_001",
    userId: "usr_003",
    name: "Rajesh Kumar",
    email: "rajesh.kumar@acmetech.com",
    role: "admin",
    status: "active",
    invitedAt: "2024-01-05",
    joinedAt: "2024-01-07",
    lastActive: "2024-01-13T11:45:00",
    permissions: ["create_invoice", "view_invoice", "manage_gstin", "view_reports", "manage_team"],
  },
  {
    id: "mem_biz_004",
    orgId: "org_biz_001",
    userId: "usr_004",
    name: "Aisha Khan",
    email: "aisha.khan@acmetech.com",
    role: "viewer",
    status: "invited",
    invitedAt: "2024-01-14",
    permissions: ["view_invoice", "view_reports"],
  },
]

// ─── REPORTS ─────────────────────────────────────────────────────────────────

export const MOCK_REPORT_SUMMARY: ReportSummary = {
  period: "January 2024",
  gstinId: "gstin_001",
  gstin: "27AABCU9603R1ZM",
  totalInvoices: 23,
  totalValue: 1420000,
  totalTaxableAmount: 1203400,
  totalCgst: 42400,
  totalSgst: 42400,
  totalIgst: 131400,
  totalCess: 0,
  totalTax: 216200,
  cancelledInvoices: 1,
  ewayBills: 8,
  irnsGenerated: 22,
}

// ─── MOCK SERVICES ───────────────────────────────────────────────────────────
// These simulate async API calls. Replace with real API calls in production.

export async function simulateIRNGeneration(invoiceId: string): Promise<{
  success: boolean
  irn?: string
  ackNo?: string
  ackDate?: string
  error?: string
}> {
  await new Promise((r) => setTimeout(r, 1800))
  // 95% success in demo
  if (Math.random() > 0.05) {
    const hash = Array.from({ length: 64 }, () =>
      "0123456789abcdef"[Math.floor(Math.random() * 16)]
    ).join("")
    return {
      success: true,
      irn: hash,
      ackNo: `1120240012${Math.floor(Math.random() * 90000 + 10000)}`,
      ackDate: new Date().toISOString(),
    }
  }
  return { success: false, error: "GSTN server unavailable. Please try again." }
}

export async function simulateEWBGeneration(data: Partial<EWayBill>): Promise<{
  success: boolean
  ewbNumber?: string
  validUntil?: string
  error?: string
}> {
  await new Promise((r) => setTimeout(r, 1200))
  return {
    success: true,
    ewbNumber: `35${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
    validUntil: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
  }
}

export async function simulateGSTINFetch(gstin: string): Promise<{
  found: boolean
  data?: Partial<BusinessGSTIN>
  error?: string
}> {
  await new Promise((r) => setTimeout(r, 900))
  if (gstin.length === 15) {
    return {
      found: true,
      data: {
        gstin,
        legalName: "Example Company Private Limited",
        tradeName: "Example Company",
        registrationType: "Regular",
        stateCode: gstin.slice(0, 2),
        state: { "27": "Maharashtra", "29": "Karnataka", "07": "Delhi", "24": "Gujarat" }[gstin.slice(0, 2)] ?? "India",
        status: "active",
      },
    }
  }
  return { found: false, error: "GSTIN not found in GSTN records." }
}
