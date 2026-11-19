"use client"
import { useState, useRef } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/toast"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { simulateApiCall, MOCK_DOC_SECTIONS } from "@/lib/mock/developer"
import { Copy, Check, Play, RotateCcw, Save, Clock, ChevronRight, ChevronDown } from "lucide-react"

type HistoryEntry = {
  id: string; method: string; endpoint: string;
  status: number; timeMs: number; timestamp: string
}

const BASE_URL_SANDBOX = "https://api.sandbox.iapfsai.com"
const BASE_URL_PROD = "https://api.iapfsai.com"

const METHOD_COLORS: Record<string, string> = {
  GET: "text-green-700 bg-green-50 border-green-200",
  POST: "text-blue-700 bg-blue-50 border-blue-200",
  PUT: "text-amber-700 bg-amber-50 border-amber-200",
  DELETE: "text-red-700 bg-red-50 border-red-200",
  PATCH: "text-purple-700 bg-purple-50 border-purple-200",
}

const DEFAULT_BODIES: Record<string, string> = {
  "/v1/auth/token": JSON.stringify({
    client_id: "sb_cid_iapfsai_7f3a9b2c1d4e5f6a",
    client_secret: "YOUR_CLIENT_SECRET",
    grant_type: "client_credentials",
  }, null, 2),
  "/v1/invoice/generate": JSON.stringify({
    gstin: "29AABCT1332L1ZF",
    documentType: "INV",
    invoiceNumber: "ACME/2024/INV/001",
    invoiceDate: "2024-01-15",
    supplyType: "B2B",
    buyer: {
      gstin: "27AABCU9603R1ZM",
      legalName: "ACME Technologies Private Limited",
      state: "Maharashtra", stateCode: "27",
      address: "123 Business Park", city: "Mumbai", pincode: "400069",
    },
    items: [{
      slNo: 1, description: "Software License", hsnCode: "998313",
      quantity: 10, unit: "NOS", unitPrice: 10000,
      taxableAmount: 100000, gstRate: 18, igst: 18000, total: 118000,
    }],
    totalTaxableAmount: 100000, totalIgst: 18000, grandTotal: 118000,
  }, null, 2),
  "/v1/invoice/cancel": JSON.stringify({
    irn: "PASTE_YOUR_IRN_HERE",
    cancelReason: "1",
    cancelRemarks: "Data entry error",
  }, null, 2),
  "/v1/eway/generate": JSON.stringify({
    gstin: "27AABCU9603R1ZM",
    irn: "PASTE_YOUR_IRN_HERE",
    transportMode: "1",
    distance: 980,
    vehicleNumber: "MH02AB1234",
    transporterName: "Express Cargo Ltd",
  }, null, 2),
}

// Flatten all endpoints from doc sections
const ALL_ENDPOINTS = MOCK_DOC_SECTIONS.flatMap((sec) =>
  (sec.endpoints ?? []).map((ep) => ({
    id: ep.id,
    method: ep.method,
    path: ep.path,
    title: ep.title,
    section: sec.title,
  }))
)

export default function PlaygroundPage() {
  const { activeWorkspace } = useWorkspaceStore()
  const { success } = useToast()
  const env = activeWorkspace?.environment ?? "sandbox"
  const baseUrl = env === "sandbox" ? BASE_URL_SANDBOX : BASE_URL_PROD

  const [selectedEpId, setSelectedEpId] = useState("auth-token")
  const [method, setMethod] = useState("POST")
  const [body, setBody] = useState(DEFAULT_BODIES["/v1/auth/token"] ?? "")
  const [token, setToken] = useState("YOUR_ACCESS_TOKEN")
  const [sending, setSending] = useState(false)
  const [response, setResponse] = useState<{
    status: number; timeMs: number; requestId: string
    data: unknown; headers: Record<string, string>
  } | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [copiedRes, setCopiedRes] = useState(false)
  const [expandedSections, setExpandedSections] = useState<string[]>(["Authentication"])

  const selectedEp = ALL_ENDPOINTS.find((e) => e.id === selectedEpId)
  const endpoint = selectedEp?.path.replace(":gstin", "27AABCU9603R1ZM").replace(":irn", "2f8e6c9a7b1d4e3f5c8a9b0d") ?? ""
  const fullUrl = `${baseUrl}${endpoint}`

  const selectEndpoint = (ep: typeof ALL_ENDPOINTS[0]) => {
    setSelectedEpId(ep.id)
    setMethod(ep.method)
    const defaultBody = DEFAULT_BODIES[ep.path]
    setBody(defaultBody ?? (ep.method !== "GET" ? '{\n  \n}' : ""))
    setResponse(null)
  }

  const send = async () => {
    setSending(true)
    try {
      const res = await simulateApiCall(`${baseUrl}${endpoint}`, method,
        method !== "GET" ? JSON.parse(body || "{}") : undefined)
      setResponse(res)
      setHistory((h) => [{
        id: res.requestId,
        method,
        endpoint,
        status: res.status,
        timeMs: res.timeMs,
        timestamp: new Date().toISOString().slice(11, 19),
      }, ...h.slice(0, 9)])
    } catch {
      setResponse({
        status: 400,
        timeMs: 0,
        requestId: "req_error",
        headers: {},
        data: { error: "Invalid JSON in request body" },
      })
    }
    setSending(false)
  }

  const copyResponse = () => {
    if (!response) return
    navigator.clipboard.writeText(JSON.stringify(response.data, null, 2))
    setCopiedRes(true)
    setTimeout(() => setCopiedRes(false), 2000)
  }

  const statusColor = (s: number) =>
    s < 300 ? "text-green-700 bg-green-50 border-green-200"
    : s < 400 ? "text-blue-700 bg-blue-50 border-blue-200"
    : "text-red-700 bg-red-50 border-red-200"

  const toggleSection = (title: string) =>
    setExpandedSections((e) => e.includes(title) ? e.filter((t) => t !== title) : [...e, title])

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "API Playground" }]}>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">API Playground</h1>
        <p className="text-sm text-gray-500 mt-0.5">Test IAPFSAI APIs interactively. All calls use mock services — no real GSTN submission.</p>
      </div>

      {env === "production" && (
        <Alert variant="error" className="mb-4">
          <strong>Production environment.</strong> API calls here affect real GSTN records. Use Sandbox for testing.
        </Alert>
      )}

      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-13rem)]">
        {/* ── Left: API Navigator ──────────────────────────────── */}
        <div className="col-span-3 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Endpoints</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {MOCK_DOC_SECTIONS.map((sec) => (
              <div key={sec.id}>
                <button
                  onClick={() => toggleSection(sec.title)}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border-y border-gray-100 text-xs font-semibold text-gray-600 uppercase tracking-wider hover:bg-gray-100 transition-colors"
                >
                  {sec.title}
                  {expandedSections.includes(sec.title)
                    ? <ChevronDown className="w-3.5 h-3.5" />
                    : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
                {expandedSections.includes(sec.title) && sec.endpoints?.map((ep) => (
                  <button
                    key={ep.id}
                    onClick={() => selectEndpoint({ ...ep, section: sec.title })}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-colors ${selectedEpId === ep.id ? "bg-blue-50" : "hover:bg-gray-50"}`}
                  >
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded border ${METHOD_COLORS[ep.method]}`}>
                      {ep.method}
                    </span>
                    <span className={`text-xs truncate ${selectedEpId === ep.id ? "text-blue-700 font-medium" : "text-gray-700"}`}>
                      {ep.title}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── Center: Request Builder ──────────────────────────── */}
        <div className="col-span-5 flex flex-col gap-3">
          {/* URL bar */}
          <div className="bg-white border border-gray-200 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs font-bold px-2 py-1 rounded border ${METHOD_COLORS[method]}`}>{method}</span>
              <code className="flex-1 text-xs text-gray-700 font-mono truncate">{fullUrl}</code>
            </div>
            <Button onClick={send} loading={sending} className="w-full" size="sm">
              <Play className="w-3.5 h-3.5" />
              {sending ? "Sending…" : "Send Request"}
            </Button>
          </div>

          {/* Request tabs */}
          <div className="bg-white border border-gray-200 rounded-xl flex flex-col flex-1 overflow-hidden">
            <Tabs defaultValue="body" className="flex flex-col flex-1">
              <div className="border-b border-gray-100 px-4">
                <TabsList variant="underline">
                  <TabsTrigger value="body" variant="underline">Body</TabsTrigger>
                  <TabsTrigger value="headers" variant="underline">Headers</TabsTrigger>
                  <TabsTrigger value="auth" variant="underline">Auth</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="body" className="flex-1 p-3">
                {method === "GET" ? (
                  <div className="flex items-center justify-center h-24 text-sm text-gray-400">
                    GET requests do not have a body
                  </div>
                ) : (
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full h-full min-h-40 p-3 font-mono text-xs bg-gray-950 text-green-400 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                    spellCheck={false}
                    placeholder='{ "key": "value" }'
                  />
                )}
              </TabsContent>

              <TabsContent value="headers" className="p-3">
                <div className="space-y-2 text-xs font-mono">
                  {[
                    ["Content-Type", "application/json"],
                    ["Accept", "application/json"],
                    ["x-api-version", "1"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <span className="text-gray-500 w-36 shrink-0">{k}:</span>
                      <span className="text-gray-900">{v}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="auth" className="p-3 space-y-3">
                <p className="text-xs text-gray-500">Bearer Token</p>
                <textarea
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  rows={3}
                  className="w-full p-3 font-mono text-xs border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Paste your access token here"
                />
                <p className="text-xs text-gray-400">
                  Get a token from <button onClick={() => selectEndpoint(ALL_ENDPOINTS[0])} className="text-blue-600 hover:underline">Generate Token</button> endpoint.
                </p>
              </TabsContent>
            </Tabs>
          </div>

          {/* History */}
          {history.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-gray-500 mb-2">Recent Requests</p>
              <div className="space-y-1">
                {history.slice(0, 4).map((h) => (
                  <div key={h.id} className="flex items-center gap-2 text-xs py-1">
                    <span className={`font-bold px-1.5 py-0.5 rounded border text-xs ${METHOD_COLORS[h.method]}`}>{h.method}</span>
                    <span className="font-mono text-gray-600 flex-1 truncate">{h.endpoint}</span>
                    <span className={`font-medium ${h.status < 300 ? "text-green-600" : "text-red-600"}`}>{h.status}</span>
                    <span className="text-gray-400">{h.timeMs}ms</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right: Response Viewer ───────────────────────────── */}
        <div className="col-span-4 bg-white border border-gray-200 rounded-xl flex flex-col overflow-hidden">
          {!response ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <Play className="w-10 h-10 text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-400">Send a request</p>
              <p className="text-xs text-gray-300 mt-1">The response will appear here</p>
            </div>
          ) : (
            <>
              {/* Status bar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-bold px-2.5 py-1 rounded-lg border ${statusColor(response.status)}`}>
                    {response.status}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Clock className="w-3.5 h-3.5" />
                    {response.timeMs}ms
                  </span>
                </div>
                <button onClick={copyResponse}
                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors">
                  {copiedRes ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedRes ? "Copied" : "Copy"}
                </button>
              </div>

              <Tabs defaultValue="response" className="flex flex-col flex-1 overflow-hidden">
                <div className="border-b border-gray-100 px-4">
                  <TabsList variant="underline">
                    <TabsTrigger value="response" variant="underline">Response</TabsTrigger>
                    <TabsTrigger value="headers" variant="underline">Headers</TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="response" className="flex-1 overflow-y-auto p-3">
                  <pre className="text-xs font-mono text-gray-800 whitespace-pre-wrap break-all leading-relaxed">
                    {JSON.stringify(response.data, null, 2)}
                  </pre>
                </TabsContent>

                <TabsContent value="headers" className="flex-1 overflow-y-auto p-3">
                  <div className="space-y-2">
                    {Object.entries(response.headers).map(([k, v]) => (
                      <div key={k} className="flex gap-2 text-xs font-mono">
                        <span className="text-blue-600 w-44 shrink-0">{k}:</span>
                        <span className="text-gray-700">{v}</span>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>

              <div className="px-3 py-2 border-t border-gray-100 bg-gray-50">
                <p className="text-xs font-mono text-gray-400">ID: {response.requestId}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </DeveloperLayout>
  )
}
