export const APP_NAME = "IAPFSAI GST Portal"
export const APP_DESCRIPTION = "GST API Integration & E-Invoice Platform"

export const ENVIRONMENTS = {
  SANDBOX: "sandbox",
  PRODUCTION: "production",
} as const

export type Environment = typeof ENVIRONMENTS[keyof typeof ENVIRONMENTS]

export const USER_TYPES = {
  TAXPAYER: "taxpayer",
  INTERMEDIARY: "intermediary",
  ECOMMERCE: "ecommerce_operator",
} as const

export const INTEGRATION_TYPES = [
  { value: "asp", label: "ASP (Application Service Provider)" },
  { value: "gsp", label: "GSP (GST Suvidha Provider)" },
  { value: "erp", label: "ERP (Enterprise Resource Planning)" },
  { value: "other", label: "Other" },
]

export const GSP_PROVIDERS = [
  { value: "nsdl", label: "NSDL e-Governance Infrastructure Limited" },
  { value: "cygnet", label: "Cygnet Infotech Private Limited" },
  { value: "wep", label: "WeP Solutions Ltd" },
  { value: "iris", label: "IRIS Business Services Limited" },
  { value: "vay", label: "Vay Network Services Private Limited" },
  { value: "alankit", label: "Alankit Limited" },
]

export const API_DURATIONS = [
  { value: "1", label: "1 Day" },
  { value: "7", label: "7 Days" },
  { value: "15", label: "15 Days" },
  { value: "30", label: "30 Days" },
]

export const INVOICE_TYPES = [
  { value: "INV", label: "Tax Invoice" },
  { value: "CRN", label: "Credit Note" },
  { value: "DBN", label: "Debit Note" },
  { value: "BIL", label: "Bill of Supply" },
]

export const CANCELLATION_REASONS = [
  { value: "1", label: "Duplicate" },
  { value: "2", label: "Data Entry Error" },
  { value: "3", label: "Order Cancelled" },
  { value: "4", label: "Others" },
]

export const INDIAN_STATES = [
  { code: "01", name: "Jammu and Kashmir" },
  { code: "02", name: "Himachal Pradesh" },
  { code: "03", name: "Punjab" },
  { code: "04", name: "Chandigarh" },
  { code: "05", name: "Uttarakhand" },
  { code: "06", name: "Haryana" },
  { code: "07", name: "Delhi" },
  { code: "08", name: "Rajasthan" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "10", name: "Bihar" },
  { code: "11", name: "Sikkim" },
  { code: "12", name: "Arunachal Pradesh" },
  { code: "13", name: "Nagaland" },
  { code: "14", name: "Manipur" },
  { code: "15", name: "Mizoram" },
  { code: "16", name: "Tripura" },
  { code: "17", name: "Meghalaya" },
  { code: "18", name: "Assam" },
  { code: "19", name: "West Bengal" },
  { code: "20", name: "Jharkhand" },
  { code: "21", name: "Odisha" },
  { code: "22", name: "Chhattisgarh" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "24", name: "Gujarat" },
  { code: "27", name: "Maharashtra" },
  { code: "29", name: "Karnataka" },
  { code: "30", name: "Goa" },
  { code: "32", name: "Kerala" },
  { code: "33", name: "Tamil Nadu" },
  { code: "34", name: "Puducherry" },
  { code: "35", name: "Andaman and Nicobar Islands" },
  { code: "36", name: "Telangana" },
  { code: "37", name: "Andhra Pradesh" },
]

export const API_ENDPOINTS = {
  AUTH: {
    name: "Authentication",
    endpoints: [
      { method: "POST", path: "/auth/token", name: "Generate Token" },
      { method: "POST", path: "/auth/refresh", name: "Refresh Token" },
    ],
  },
  GSTIN: {
    name: "GSTIN APIs",
    endpoints: [
      { method: "GET", path: "/gstin/:gstin", name: "Get GSTIN Details" },
      { method: "POST", path: "/gstin/sync", name: "Sync GSTIN" },
    ],
  },
  INVOICE: {
    name: "Invoice APIs",
    endpoints: [
      { method: "POST", path: "/invoice/generate", name: "Generate IRN" },
      { method: "POST", path: "/invoice/cancel", name: "Cancel IRN" },
      { method: "GET", path: "/invoice/:irn", name: "Get IRN Details" },
      { method: "GET", path: "/invoice/search", name: "Search Invoice" },
    ],
  },
  EWAY: {
    name: "E-Way Bill APIs",
    endpoints: [
      { method: "POST", path: "/eway/generate", name: "Generate E-Way Bill" },
      { method: "GET", path: "/eway/:ewbNo", name: "Get E-Way Bill" },
      { method: "POST", path: "/eway/cancel", name: "Cancel E-Way Bill" },
      { method: "PUT", path: "/eway/update-vehicle", name: "Update Vehicle" },
    ],
  },
}

export const ROLES = [
  { value: "super_admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "accountant", label: "Accountant" },
  { value: "developer", label: "Developer" },
  { value: "viewer", label: "Viewer" },
]

export const PERMISSIONS = [
  { group: "Dashboard", permissions: ["view_dashboard"] },
  { group: "GSTIN", permissions: ["view_gstin", "add_gstin", "edit_gstin", "delete_gstin"] },
  { group: "Invoice", permissions: ["view_invoice", "generate_invoice", "cancel_invoice"] },
  { group: "API", permissions: ["view_api", "test_api", "manage_credentials"] },
  { group: "Reports", permissions: ["view_reports", "export_reports"] },
  { group: "Users", permissions: ["view_users", "invite_users", "manage_users"] },
  { group: "Settings", permissions: ["view_settings", "edit_settings"] },
]
