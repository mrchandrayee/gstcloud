/**
 * MOCK DATA — Developer Workspace
 * All data is simulated. No real GST API calls are made.
 * This file is the single source of truth for developer workspace demo data.
 */

import {
  ApiCredential, SandboxGSTIN, ApiLog, Webhook, WebhookDelivery,
  ProductionApplication, ApiUsagePoint, EndpointUsage, DocSection,
} from "@/types/developer"

// ─── CREDENTIALS ─────────────────────────────────────────────────────────────

export const MOCK_CREDENTIALS: ApiCredential[] = [
  {
    id: "cred_sb_001",
    environment: "sandbox",
    clientId: "sb_cid_iapfsai_7f3a9b2c1d4e5f6a",
    clientSecret: "sb_cs_••••••••••••••••••••••••••••••••",  // always masked
    portalId: "sb_portal_iapfsai_8847",
    status: "active",
    createdAt: "2024-01-01T10:00:00",
    lastUsedAt: "2024-01-15T10:30:00",
    expiresAt: "2026-01-01T00:00:00",
    createdBy: "Chandrayee Singh",
  },
  {
    id: "cred_pr_001",
    environment: "production",
    clientId: "pr_cid_iapfsai_9e8d7c6b5a4f3e2d",
    clientSecret: "pr_cs_••••••••••••••••••••••••••••••••",
    portalId: "pr_portal_iapfsai_2291",
    status: "active",
    createdAt: "2024-01-10T14:00:00",
    lastUsedAt: "2024-01-15T09:15:00",
    expiresAt: "2026-01-10T00:00:00",
    createdBy: "Chandrayee Singh",
  },
]

// Revealed secret value shown only during regeneration — never in normal UI
export const MOCK_REVEALED_SECRET = "sb_cs_xK9mPq2vRwTnLsHdZeAcFgJoByXuViNk"

// ─── SANDBOX GSTINs ──────────────────────────────────────────────────────────

export const MOCK_SANDBOX_GSTINS: SandboxGSTIN[] = [
  {
    id: "sg_001",
    gstin: "29AABCT1332L1ZF",
    type: "dummy",
    tradeName: "Sandbox Test Company One",
    state: "Karnataka",
    stateCode: "29",
    username: "sandbox_test_001",
    otpVerified: true,
    irpConfigured: true,
    apiAccessEnabled: true,
    createdAt: "2024-01-02",
    lastUsed: "2024-01-15",
  },
  {
    id: "sg_002",
    gstin: "27AABCU9603R1ZM",
    type: "real",
    tradeName: "ACME Technologies (Sandbox)",
    state: "Maharashtra",
    stateCode: "27",
    username: "acme_sandbox_001",
    otpVerified: true,
    irpConfigured: true,
    apiAccessEnabled: true,
    createdAt: "2024-01-05",
    lastUsed: "2024-01-14",
  },
]

// ─── API LOGS ────────────────────────────────────────────────────────────────

export const MOCK_API_LOGS: ApiLog[] = [
  {
    id: "log_001",
    requestId: "req_01HQK7M8N9PQRST2UVWXYZ3A4B",
    environment: "sandbox",
    method: "POST",
    endpoint: "/v1/invoice/generate",
    statusCode: 200,
    responseTimeMs: 1247,
    gstin: "29AABCT1332L1ZF",
    timestamp: "2024-01-15T10:30:00",
    requestBody: {
      gstin: "29AABCT1332L1ZF",
      documentType: "INV",
      invoiceNumber: "ACME/2024/INV/001",
      invoiceDate: "2024-01-15",
    },
    responseBody: {
      success: true,
      irn: "2f8e6c9a7b1d4e3f5c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f",
      ackNo: "112024001234567",
      ackDate: "2024-01-15T10:30:00Z",
    },
  },
  {
    id: "log_002",
    requestId: "req_02CDE5F6G7HIJKL8MNOPQR9STU0V",
    environment: "sandbox",
    method: "GET",
    endpoint: "/v1/gstin/27AABCU9603R1ZM",
    statusCode: 200,
    responseTimeMs: 423,
    gstin: "27AABCU9603R1ZM",
    timestamp: "2024-01-15T10:15:00",
    responseBody: {
      gstin: "27AABCU9603R1ZM",
      legalName: "ACME Technologies Private Limited",
      status: "Active",
      state: "Maharashtra",
    },
  },
  {
    id: "log_003",
    requestId: "req_03WXY1Z2A3BCDEF4GHIJKL5MNO6P",
    environment: "sandbox",
    method: "POST",
    endpoint: "/v1/auth/token",
    statusCode: 200,
    responseTimeMs: 189,
    timestamp: "2024-01-15T10:00:00",
    responseBody: {
      access_token: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
      token_type: "Bearer",
      expires_in: 3600,
    },
  },
  {
    id: "log_004",
    requestId: "req_04QRS7T8U9VWXYZ0ABCDE1FGH2IJ",
    environment: "sandbox",
    method: "POST",
    endpoint: "/v1/invoice/cancel",
    statusCode: 400,
    responseTimeMs: 312,
    gstin: "29AABCT1332L1ZF",
    timestamp: "2024-01-14T16:40:00",
    errorCode: "IRN_ALREADY_CANCELLED",
    errorMessage: "The IRN has already been cancelled.",
    requestBody: {
      irn: "2f8e6c9a7b1d4e3f5c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f",
      cancelReason: "1",
    },
    responseBody: {
      success: false,
      error: { code: "IRN_ALREADY_CANCELLED", message: "The IRN has already been cancelled." },
    },
  },
  {
    id: "log_005",
    requestId: "req_05KLM3N4O5PQRST6UVWXY7ZAB8CD",
    environment: "sandbox",
    method: "POST",
    endpoint: "/v1/eway/generate",
    statusCode: 200,
    responseTimeMs: 876,
    gstin: "27AABCU9603R1ZM",
    timestamp: "2024-01-14T14:25:00",
    responseBody: {
      success: true,
      ewbNumber: "351234567890",
      validFrom: "2024-01-14T14:25:00Z",
      validUntil: "2024-01-19T23:59:59Z",
    },
  },
  {
    id: "log_006",
    requestId: "req_06EFG9H0I1JKLMN2OPQRS3TUV4WX",
    environment: "sandbox",
    method: "GET",
    endpoint: "/v1/health",
    statusCode: 200,
    responseTimeMs: 45,
    timestamp: "2024-01-14T14:00:00",
    responseBody: { status: "healthy", version: "1.4.2", timestamp: "2024-01-14T14:00:00Z" },
  },
  {
    id: "log_007",
    requestId: "req_07YZA5B6C7DEFGH8IJKLM9NOP0QR",
    environment: "sandbox",
    method: "POST",
    endpoint: "/v1/invoice/generate",
    statusCode: 422,
    responseTimeMs: 234,
    gstin: "29AABCT1332L1ZF",
    timestamp: "2024-01-13T11:15:00",
    errorCode: "INVALID_GSTIN",
    errorMessage: "Buyer GSTIN is invalid or not registered.",
    requestBody: { buyerGstin: "INVALID123", documentType: "INV" },
    responseBody: {
      success: false,
      error: { code: "INVALID_GSTIN", message: "Buyer GSTIN is invalid or not registered." },
    },
  },
]

// ─── WEBHOOKS ─────────────────────────────────────────────────────────────────

export const MOCK_WEBHOOKS: Webhook[] = [
  {
    id: "wh_001",
    url: "https://api.acmetech.com/webhooks/iapfsai",
    description: "Main production webhook",
    events: ["irn.generated", "irn.cancelled", "ewb.generated"],
    status: "active",
    secret: "whsec_••••••••••••••••••••••••••••",
    createdAt: "2024-01-05",
    lastTriggeredAt: "2024-01-15T10:30:00",
    successCount: 142,
    failureCount: 3,
  },
  {
    id: "wh_002",
    url: "https://staging.acmetech.com/webhooks/gstin",
    description: "Staging GSTIN events",
    events: ["gstin.verified", "production.approved"],
    status: "paused",
    secret: "whsec_••••••••••••••••••••••••••••",
    createdAt: "2024-01-10",
    successCount: 12,
    failureCount: 0,
  },
]

export const MOCK_DELIVERIES: WebhookDelivery[] = [
  {
    id: "del_001",
    webhookId: "wh_001",
    event: "irn.generated",
    status: "delivered",
    httpStatus: 200,
    responseTimeMs: 234,
    timestamp: "2024-01-15T10:30:05",
    payload: { event: "irn.generated", irn: "2f8e6c9a...", ackNo: "112024001234567" },
    responseBody: `{"received": true}`,
  },
  {
    id: "del_002",
    webhookId: "wh_001",
    event: "irn.generated",
    status: "failed",
    httpStatus: 503,
    responseTimeMs: 5000,
    timestamp: "2024-01-14T14:20:00",
    payload: { event: "irn.generated", irn: "3a7f5d8b...", ackNo: "112024001234568" },
    error: "Connection timeout after 5000ms",
  },
  {
    id: "del_003",
    webhookId: "wh_001",
    event: "ewb.generated",
    status: "delivered",
    httpStatus: 200,
    responseTimeMs: 189,
    timestamp: "2024-01-14T14:25:05",
    payload: { event: "ewb.generated", ewbNumber: "351234567890" },
    responseBody: `{"ok": true}`,
  },
]

// ─── PRODUCTION APPLICATION ──────────────────────────────────────────────────

export const MOCK_PROD_APP: ProductionApplication = {
  id: "papp_001",
  referenceNumber: "PROD-APP-2024-0047",
  status: "under_review",
  organisationName: "TechSoft Solutions Private Limited",
  gstin: "29AABCU9603R1ZM",
  integrationType: "ERP",
  gstCertificateUrl: "gst_cert_techsoft.pdf",
  panCardUrl: "pan_techsoft.pdf",
  incorporationCertUrl: "inc_cert_techsoft.pdf",
  primarySpocName: "Amit Patel",
  primarySpocEmail: "amit.patel@techsoft.com",
  primarySpocMobile: "9876543210",
  secondarySpocName: "Priya Sharma",
  secondarySpocEmail: "priya.sharma@techsoft.com",
  secondarySpocMobile: "9123456789",
  staticIps: ["103.21.244.0", "103.22.200.0"],
  testReportUrl: "test_report_techsoft.pdf",
  testCallCount: 1247,
  testSuccessRate: 96.3,
  submittedAt: "2024-01-12T10:00:00",
  createdAt: "2024-01-08T14:30:00",
}

// ─── ANALYTICS ───────────────────────────────────────────────────────────────

export const MOCK_USAGE_7D: ApiUsagePoint[] = [
  { date: "Jan 9",  total: 147, success: 145, errors: 2, avgLatencyMs: 423 },
  { date: "Jan 10", total: 183, success: 182, errors: 1, avgLatencyMs: 398 },
  { date: "Jan 11", total: 141, success: 138, errors: 3, avgLatencyMs: 445 },
  { date: "Jan 12", total: 201, success: 201, errors: 0, avgLatencyMs: 371 },
  { date: "Jan 13", total: 179, success: 177, errors: 2, avgLatencyMs: 412 },
  { date: "Jan 14", total: 216, success: 215, errors: 1, avgLatencyMs: 389 },
  { date: "Jan 15", total: 189, success: 188, errors: 1, avgLatencyMs: 423 },
]

export const MOCK_ENDPOINT_USAGE: EndpointUsage[] = [
  { endpoint: "/v1/invoice/generate", method: "POST", calls: 542, avgLatencyMs: 1247, errorRate: 1.8 },
  { endpoint: "/v1/auth/token",       method: "POST", calls: 410, avgLatencyMs: 189,  errorRate: 0 },
  { endpoint: "/v1/gstin/:gstin",     method: "GET",  calls: 310, avgLatencyMs: 423,  errorRate: 0.6 },
  { endpoint: "/v1/eway/generate",    method: "POST", calls: 190, avgLatencyMs: 876,  errorRate: 2.1 },
  { endpoint: "/v1/invoice/cancel",   method: "POST", calls: 85,  avgLatencyMs: 312,  errorRate: 4.7 },
  { endpoint: "/v1/invoice/:irn",     method: "GET",  calls: 71,  avgLatencyMs: 267,  errorRate: 0 },
  { endpoint: "/v1/health",           method: "GET",  calls: 648, avgLatencyMs: 45,   errorRate: 0 },
]

// ─── API DOCUMENTATION ───────────────────────────────────────────────────────

export const MOCK_DOC_SECTIONS: DocSection[] = [
  {
    id: "authentication",
    title: "Authentication",
    description: "All API requests require a Bearer token obtained from the authentication endpoint.",
    endpoints: [
      {
        id: "auth-token",
        method: "POST",
        path: "/v1/auth/token",
        title: "Generate Access Token",
        description: "Exchange your Client ID and Client Secret for a JWT Bearer token. Tokens are valid for 1 hour.",
        authRequired: false,
        requestParams: [],
        requestBody: {
          client_id: "sb_cid_iapfsai_7f3a9b2c1d4e5f6a",
          client_secret: "your_client_secret",
          grant_type: "client_credentials",
        },
        responseBody: {
          access_token: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbGllbnRfMDAxIiwiZXhwIjoxNzA1MzA4NjAwfQ.signature",
          token_type: "Bearer",
          expires_in: 3600,
          scope: "api:read api:write",
        },
        errorCodes: [
          { code: "INVALID_CLIENT", message: "Client ID or Secret is incorrect.", resolution: "Verify your credentials in the Developer Dashboard." },
          { code: "CLIENT_INACTIVE", message: "Your API client has been deactivated.", resolution: "Contact support@iapfsai.com" },
        ],
        curlExample: `curl -X POST https://api.sandbox.iapfsai.com/v1/auth/token \\
  -H "Content-Type: application/json" \\
  -d '{
    "client_id": "sb_cid_iapfsai_7f3a9b2c1d4e5f6a",
    "client_secret": "your_client_secret",
    "grant_type": "client_credentials"
  }'`,
        jsExample: `const response = await fetch('https://api.sandbox.iapfsai.com/v1/auth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    client_id: 'sb_cid_iapfsai_7f3a9b2c1d4e5f6a',
    client_secret: process.env.IAPFSAI_CLIENT_SECRET,
    grant_type: 'client_credentials'
  })
})
const { access_token } = await response.json()`,
        pythonExample: `import requests

response = requests.post(
    'https://api.sandbox.iapfsai.com/v1/auth/token',
    json={
        'client_id': 'sb_cid_iapfsai_7f3a9b2c1d4e5f6a',
        'client_secret': os.environ['IAPFSAI_CLIENT_SECRET'],
        'grant_type': 'client_credentials'
    }
)
access_token = response.json()['access_token']`,
      },
    ],
  },
  {
    id: "gstin-apis",
    title: "GSTIN APIs",
    description: "Fetch and validate GSTIN registration details from GSTN.",
    endpoints: [
      {
        id: "gstin-get",
        method: "GET",
        path: "/v1/gstin/:gstin",
        title: "Get GSTIN Details",
        description: "Retrieve current registration details for any active GSTIN. Use this to validate buyer/supplier GSTINs before generating invoices.",
        authRequired: true,
        requestParams: [
          { name: "gstin", type: "string (path)", required: true, description: "15-character GSTIN (e.g. 27AABCU9603R1ZM)" },
        ],
        responseBody: {
          success: true,
          data: {
            gstin: "27AABCU9603R1ZM",
            legalName: "ACME Technologies Private Limited",
            tradeName: "ACME Tech",
            state: "Maharashtra",
            stateCode: "27",
            status: "Active",
            registrationType: "Regular",
            pan: "AABCU9603R",
          },
        },
        errorCodes: [
          { code: "GSTIN_NOT_FOUND", message: "GSTIN not found in GSTN records.", resolution: "Verify the GSTIN format and ensure the registration is active." },
          { code: "GSTIN_INACTIVE", message: "GSTIN is registered but inactive.", resolution: "Contact the taxpayer to verify their registration status." },
        ],
        curlExample: `curl -X GET https://api.sandbox.iapfsai.com/v1/gstin/27AABCU9603R1ZM \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"`,
        jsExample: `const res = await fetch(
  'https://api.sandbox.iapfsai.com/v1/gstin/27AABCU9603R1ZM',
  { headers: { 'Authorization': \`Bearer \${accessToken}\` } }
)
const { data } = await res.json()`,
        pythonExample: `resp = requests.get(
    'https://api.sandbox.iapfsai.com/v1/gstin/27AABCU9603R1ZM',
    headers={'Authorization': f'Bearer {access_token}'}
)
data = resp.json()['data']`,
      },
    ],
  },
  {
    id: "invoice-apis",
    title: "Invoice APIs",
    description: "Generate, cancel and retrieve e-invoice IRNs. These are the core APIs for e-invoice compliance.",
    endpoints: [
      {
        id: "irn-generate",
        method: "POST",
        path: "/v1/invoice/generate",
        title: "Generate IRN",
        description: "Register an invoice with the IRP and receive an IRN (Invoice Reference Number), signed QR code, and acknowledgement details. This is the primary API for e-invoice generation.",
        authRequired: true,
        requestParams: [],
        requestBody: {
          gstin: "29AABCT1332L1ZF",
          documentType: "INV",
          invoiceNumber: "ACME/2024/INV/001",
          invoiceDate: "2024-01-15",
          supplyType: "B2B",
          reverseCharge: false,
          placeOfSupply: "29",
          buyer: {
            gstin: "27AABCU9603R1ZM",
            legalName: "ACME Technologies Private Limited",
            address: "123 Business Park",
            city: "Mumbai",
            state: "Maharashtra",
            stateCode: "27",
            pincode: "400069",
          },
          items: [
            {
              slNo: 1,
              description: "Software License",
              hsnCode: "998313",
              quantity: 10,
              unit: "NOS",
              unitPrice: 10000,
              taxableAmount: 100000,
              gstRate: 18,
              cgst: 0,
              sgst: 0,
              igst: 18000,
              total: 118000,
            },
          ],
          totalTaxableAmount: 100000,
          totalIgst: 18000,
          grandTotal: 118000,
        },
        responseBody: {
          success: true,
          irn: "2f8e6c9a7b1d4e3f5c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f",
          ackNo: "112024001234567",
          ackDate: "2024-01-15T10:30:00Z",
          signedInvoice: "BASE64_ENCODED_SIGNED_INVOICE",
          signedQrCode: "BASE64_ENCODED_QR_CODE",
        },
        errorCodes: [
          { code: "INVALID_GSTIN", message: "Supplier or buyer GSTIN is invalid.", resolution: "Use /v1/gstin/:gstin to validate GSTINs before generating IRN." },
          { code: "DUPLICATE_IRN", message: "An IRN already exists for this invoice.", resolution: "Each invoice number can only be registered once per GSTIN per year." },
          { code: "IRP_UNAVAILABLE", message: "IRP server is temporarily unavailable.", resolution: "Retry after 30 seconds. Check /v1/health for status." },
        ],
        curlExample: `curl -X POST https://api.sandbox.iapfsai.com/v1/invoice/generate \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "gstin": "29AABCT1332L1ZF",
    "documentType": "INV",
    "invoiceNumber": "ACME/2024/INV/001",
    "invoiceDate": "2024-01-15",
    "buyer": { "gstin": "27AABCU9603R1ZM", ... },
    "items": [...]
  }'`,
        jsExample: `const response = await fetch(
  'https://api.sandbox.iapfsai.com/v1/invoice/generate',
  {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${accessToken}\`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(invoicePayload)
  }
)
const { irn, ackNo, signedQrCode } = await response.json()`,
        pythonExample: `response = requests.post(
    'https://api.sandbox.iapfsai.com/v1/invoice/generate',
    headers={
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json'
    },
    json=invoice_payload
)
result = response.json()
irn = result['irn']`,
      },
      {
        id: "irn-cancel",
        method: "POST",
        path: "/v1/invoice/cancel",
        title: "Cancel IRN",
        description: "Cancel a previously generated IRN. Cancellation is only allowed within 24 hours of generation.",
        authRequired: true,
        requestBody: {
          irn: "2f8e6c9a7b1d4e3f5c8a9b0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f",
          cancelReason: "1",
          cancelRemarks: "Data entry error — wrong buyer GSTIN",
        },
        responseBody: {
          success: true,
          cancelDate: "2024-01-15T14:00:00Z",
          message: "IRN cancelled successfully.",
        },
        errorCodes: [
          { code: "IRN_ALREADY_CANCELLED", message: "The IRN has already been cancelled.", resolution: "An IRN can only be cancelled once." },
          { code: "CANCEL_WINDOW_EXPIRED", message: "Cancellation window (24 hours) has expired.", resolution: "IRNs cannot be cancelled after 24 hours of generation." },
        ],
        curlExample: `curl -X POST https://api.sandbox.iapfsai.com/v1/invoice/cancel \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "irn": "2f8e6c9a7b1d4e3f...",
    "cancelReason": "1",
    "cancelRemarks": "Data entry error"
  }'`,
        jsExample: `await fetch('/v1/invoice/cancel', {
  method: 'POST',
  headers: { 'Authorization': \`Bearer \${token}\` },
  body: JSON.stringify({ irn, cancelReason: '1' })
})`,
        pythonExample: `requests.post('/v1/invoice/cancel',
  headers={'Authorization': f'Bearer {token}'},
  json={'irn': irn, 'cancelReason': '1'}
)`,
      },
      {
        id: "irn-get",
        method: "GET",
        path: "/v1/invoice/:irn",
        title: "Get IRN Details",
        description: "Retrieve full details of a previously generated IRN.",
        authRequired: true,
        requestParams: [
          { name: "irn", type: "string (path)", required: true, description: "64-character IRN hash" },
        ],
        responseBody: {
          success: true,
          data: {
            irn: "2f8e6c9a7b1d4e3f...",
            ackNo: "112024001234567",
            ackDate: "2024-01-15T10:30:00Z",
            gstin: "29AABCT1332L1ZF",
            invoiceNumber: "ACME/2024/INV/001",
            status: "Active",
          },
        },
        errorCodes: [
          { code: "IRN_NOT_FOUND", message: "No IRN found for the provided hash.", resolution: "Verify the IRN value is exactly 64 characters." },
        ],
        curlExample: `curl -X GET "https://api.sandbox.iapfsai.com/v1/invoice/2f8e6c9a..." \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"`,
        jsExample: `const res = await fetch(\`/v1/invoice/\${irn}\`, {
  headers: { 'Authorization': \`Bearer \${token}\` }
})`,
        pythonExample: `resp = requests.get(f'/v1/invoice/{irn}',
  headers={'Authorization': f'Bearer {token}'}
)`,
      },
    ],
  },
  {
    id: "eway-apis",
    title: "E-Way Bill APIs",
    description: "Generate and manage E-Way Bills for goods movement.",
    endpoints: [
      {
        id: "ewb-generate",
        method: "POST",
        path: "/v1/eway/generate",
        title: "Generate E-Way Bill",
        description: "Create an E-Way Bill for inter-state or intra-state goods movement.",
        authRequired: true,
        requestBody: {
          gstin: "27AABCU9603R1ZM",
          irn: "2f8e6c9a7b1d4e3f...",
          transportMode: "1",
          distance: 980,
          vehicleNumber: "MH02AB1234",
          transporterName: "Express Cargo Ltd",
          consigneeGstin: "29AAFCD5862R1ZR",
          documentNumber: "ACME/2024/INV/001",
          documentDate: "2024-01-15",
          totalValue: 165200,
        },
        responseBody: {
          success: true,
          ewbNumber: "351234567890",
          validFrom: "2024-01-15T10:35:00Z",
          validUntil: "2024-01-19T23:59:59Z",
        },
        errorCodes: [
          { code: "EWB_LIMIT_EXCEEDED", message: "Vehicle has reached the maximum number of E-Way Bills.", resolution: "Use a different vehicle or extend existing E-Way Bills." },
          { code: "INVALID_VEHICLE", message: "Vehicle number format is invalid.", resolution: "Use format: State code + 2 letters + 4 digits (e.g. MH02AB1234)." },
        ],
        curlExample: `curl -X POST https://api.sandbox.iapfsai.com/v1/eway/generate \\
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{ "gstin": "27AABCU9603R1ZM", "irn": "...", "vehicleNumber": "MH02AB1234" }'`,
        jsExample: `const { ewbNumber } = await (await fetch('/v1/eway/generate', {
  method: 'POST',
  headers: { 'Authorization': \`Bearer \${token}\` },
  body: JSON.stringify(ewbPayload)
})).json()`,
        pythonExample: `result = requests.post('/v1/eway/generate',
  headers={'Authorization': f'Bearer {token}'},
  json=ewb_payload
).json()`,
      },
    ],
  },
  {
    id: "health",
    title: "Health & Status",
    description: "Check API availability and get system status.",
    endpoints: [
      {
        id: "health-check",
        method: "GET",
        path: "/v1/health",
        title: "API Health Check",
        description: "Check if the API is available. No authentication required.",
        authRequired: false,
        responseBody: {
          status: "healthy",
          version: "1.4.2",
          environment: "sandbox",
          services: {
            auth: "operational",
            irn: "operational",
            gstin: "operational",
            eway: "operational",
          },
          timestamp: "2024-01-15T10:30:00Z",
        },
        errorCodes: [],
        curlExample: `curl https://api.sandbox.iapfsai.com/v1/health`,
        jsExample: `const { status } = await (await fetch('/v1/health')).json()`,
        pythonExample: `status = requests.get('/v1/health').json()['status']`,
      },
    ],
  },
]

// ─── MOCK SERVICES ────────────────────────────────────────────────────────────

export async function simulateApiCall(endpoint: string, method: string, body?: unknown): Promise<{
  status: number
  timeMs: number
  data: unknown
  headers: Record<string, string>
  requestId: string
}> {
  const delay = 300 + Math.random() * 1500
  await new Promise((r) => setTimeout(r, delay))

  const requestId = `req_${Array.from({ length: 26 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 36)]).join("")}`
  const baseHeaders = {
    "content-type": "application/json",
    "x-request-id": requestId,
    "x-ratelimit-limit": "1000",
    "x-ratelimit-remaining": "987",
    "x-response-time": `${Math.round(delay)}ms`,
  }

  if (endpoint.includes("/auth/token")) {
    return {
      status: 200,
      timeMs: Math.round(delay),
      requestId,
      headers: baseHeaders,
      data: {
        access_token: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbGllbnRfMDAxIiwiZXhwIjoxNzA1MzA4NjAwfQ.mock_signature",
        token_type: "Bearer",
        expires_in: 3600,
        scope: "api:read api:write",
      },
    }
  }

  if (endpoint.includes("/invoice/generate")) {
    const hash = Array.from({ length: 64 }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("")
    return {
      status: 200,
      timeMs: Math.round(delay),
      requestId,
      headers: baseHeaders,
      data: {
        success: true,
        irn: hash,
        ackNo: `1120240012${Math.floor(Math.random() * 90000 + 10000)}`,
        ackDate: new Date().toISOString(),
        signedInvoice: "BASE64_ENCODED_SIGNED_INVOICE_PLACEHOLDER",
        signedQrCode: "BASE64_ENCODED_QR_CODE_PLACEHOLDER",
      },
    }
  }

  if (endpoint.includes("/gstin/")) {
    const gstin = endpoint.split("/v1/gstin/")[1] ?? ""
    return {
      status: 200,
      timeMs: Math.round(delay),
      requestId,
      headers: baseHeaders,
      data: {
        success: true,
        data: {
          gstin,
          legalName: "Example Company Private Limited",
          tradeName: "Example Company",
          state: "Maharashtra",
          stateCode: "27",
          status: "Active",
          registrationType: "Regular",
          pan: gstin.slice(2, 12),
        },
      },
    }
  }

  if (endpoint.includes("/eway/generate")) {
    return {
      status: 200,
      timeMs: Math.round(delay),
      requestId,
      headers: baseHeaders,
      data: {
        success: true,
        ewbNumber: `35${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
        validFrom: new Date().toISOString(),
        validUntil: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      },
    }
  }

  if (endpoint.includes("/health")) {
    return {
      status: 200,
      timeMs: 45,
      requestId,
      headers: baseHeaders,
      data: { status: "healthy", version: "1.4.2", environment: "sandbox", timestamp: new Date().toISOString() },
    }
  }

  return {
    status: 200,
    timeMs: Math.round(delay),
    requestId,
    headers: baseHeaders,
    data: { success: true, message: "Request processed successfully." },
  }
}
