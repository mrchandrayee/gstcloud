"use client"

import { useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { useAppStore } from "@/lib/store"
import {
  Terminal,
  Play,
  Copy,
  RotateCcw,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  ShieldCheck,
  Send,
  Code2,
} from "lucide-react"

export default function ApiExplorerPage() {
  const { environment } = useAppStore()
  const { toast, success, error: toastError, warning, info } = useToast()

  const apiEndpoints = [
    {
      group: "Authentication",
      items: [
        {
          id: "auth-token",
          name: "Generate Auth Token",
          method: "POST",
          path: "/api/v1/auth/token",
          payload: JSON.stringify(
            {
              clientId: "iapfsai_sbx_cl_49201948510293",
              clientSecret: "sbx_sec_7a9fbc9102834710abcf9810239481",
              gstin: "27AABCU9603R1ZM",
            },
            null,
            2
          ),
        },
        {
          id: "auth-refresh",
          name: "Refresh Token",
          method: "POST",
          path: "/api/v1/auth/refresh",
          payload: JSON.stringify({ refreshToken: "ref_tok_89a0b1298401928" }, null, 2),
        },
      ],
    },
    {
      group: "E-Invoice & IRN",
      items: [
        {
          id: "gen-irn",
          name: "Generate IRN (E-Invoice)",
          method: "POST",
          path: "/api/v1/invoice/generate-irn",
          payload: JSON.stringify(
            {
              Version: "1.1",
              TranDtls: { TaxSch: "GST", SupTyp: "B2B", RegRev: "N", EcmGstin: null, IgstOnIntra: "N" },
              DocDtls: { Typ: "INV", No: "INV/2025/0091", Dt: "15/01/2025" },
              SellerDtls: { Gstin: "27AABCU9603R1ZM", LglNm: "ACME Technologies Ltd", TrdNm: "ACME Tech", Addr1: "MIDC Andheri East", Loc: "Mumbai", Pin: 400093, Stcd: "27" },
              BuyerDtls: { Gstin: "29AAFCD5862R1ZR", LglNm: "Infosys Staging Hub", TrdNm: "Infosys", Pos: "29", Addr1: "Electronic City", Loc: "Bengaluru", Pin: 560100, Stcd: "29" },
              ItemList: [
                { SlNo: "1", PrdDesc: "Cloud Server Hosting Tier-A", IsServc: "Y", HsnCd: "998313", Qty: 1, Unit: "NOS", UnitPrice: 85000, TotAmt: 85000, GstRt: 18, IgstAmt: 15300, TotItemVal: 100300 }
              ],
              ValDtls: { AssVal: 85000, IgstVal: 15300, TotInvVal: 100300 }
            },
            null,
            2
          ),
        },
        {
          id: "cancel-irn",
          name: "Cancel IRN",
          method: "POST",
          path: "/api/v1/invoice/cancel-irn",
          payload: JSON.stringify(
            {
              Irn: "3490b8f0923a1029384710293847102938471029384710293847102938471029",
              CnlRsn: "1",
              CnlRem: "Wrong quantity entered in line item 1"
            },
            null,
            2
          ),
        },
        {
          id: "lookup-irn",
          name: "Get IRN Details",
          method: "GET",
          path: "/api/v1/invoice/details/3490b8f0923a1029384710293847102938471029384710293847102938471029",
          payload: "{}",
        },
      ],
    },
    {
      group: "GSTIN Registry",
      items: [
        {
          id: "gstin-info",
          name: "Get GSTIN Details",
          method: "GET",
          path: "/api/v1/gstin/27AABCU9603R1ZM/details",
          payload: "{}",
        },
      ],
    },
    {
      group: "E-Way Bill",
      items: [
        {
          id: "gen-ewb",
          name: "Generate E-Way Bill",
          method: "POST",
          path: "/api/v1/ewaybill/generate",
          payload: JSON.stringify(
            {
              Irn: "3490b8f0923a1029384710293847102938471029384710293847102938471029",
              TransId: "27AABCT1234A1Z9",
              TransName: "BlueDart Express Ltd",
              Distance: 940,
              TransDocNo: "BLD-902184",
              TransDocDt: "15/01/2025",
              VehNo: "MH02EZ1234",
              VehType: "R"
            },
            null,
            2
          ),
        },
      ],
    },
  ]

  const [selectedEndpoint, setSelectedEndpoint] = useState(apiEndpoints[1].items[0])
  const [requestBody, setRequestBody] = useState(apiEndpoints[1].items[0].payload)
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<{
    status: number
    statusText: string
    duration: number
    timestamp: string
    data: Record<string, unknown>
  } | null>(null)

  const handleSelectEndpoint = (ep: { id: string; name: string; method: string; path: string; payload: string }) => {
    setSelectedEndpoint(ep)
    setRequestBody(ep.payload)
  }

  const handleSendRequest = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      const isError = requestBody.includes("error") || requestBody.includes("INVALID")
      if (isError) {
        setResponse({
          status: 400,
          statusText: "Bad Request",
          duration: 45,
          timestamp: new Date().toISOString(),
          data: {
            success: false,
            code: "ERR_GSTIN_INVALID_CHECKSUM",
            message: "The buyer GSTIN failed 15-character Modulus-36 checksum verification.",
            suggestedResolution: "Verify the 14th character Z and final check digit with taxpayer.",
          }
        })
      } else {
        setResponse({
          status: 200,
          statusText: "OK",
          duration: Math.floor(25 + Math.random() * 20),
          timestamp: new Date().toISOString(),
          data: {
            success: true,
            code: "SUCCESS_200",
            message: "Request executed successfully against IRP gateway.",
            result: {
              AckNo: Math.floor(1000000000000 + Math.random() * 9000000000000),
              AckDt: new Date().toISOString().replace("T", " ").slice(0, 19),
              Irn: "3490b8f0923a1029384710293847102938471029384710293847102938471029",
              SignedStatus: "DIGITALLY_SIGNED_NIC",
              ExecutionMode: environment.toUpperCase(),
            }
          }
        })
      }
      if (response) toast("success", "Request Dispatched", `HTTP 200 OK (${response.duration}ms)`)
    }, 600)
  }

  const copyResponse = () => {
    if (response) navigator.clipboard.writeText(JSON.stringify(response.data, null, 2))
    toast("success", "Response JSON Copied")
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "API Explorer" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Interactive API Explorer</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Postman-like environment for testing live & sandbox GST IRP payload validation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full uppercase border ${
                environment === "sandbox"
                  ? "bg-amber-50 text-amber-800 border-amber-300"
                  : "bg-emerald-50 text-emerald-800 border-emerald-300"
              }`}
            >
              Target: {environment.toUpperCase()}
            </span>
          </div>
        </div>

        {/* 3-Column Studio Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[620px]">
          {/* LEFT COLUMN: Endpoints Tree (3 Cols) */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">API Endpoint Catalog</h2>
              <div className="space-y-4">
                {apiEndpoints.map((group) => (
                  <div key={group.group} className="space-y-1">
                    <p className="text-xs font-semibold text-slate-700 px-2 py-1">{group.group}</p>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const isSelected = selectedEndpoint.id === item.id
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleSelectEndpoint(item)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                              isSelected
                                ? "bg-blue-50 text-blue-700 font-semibold"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate">{item.name}</span>
                            <span
                              className={`text-[10px] font-mono font-bold px-1 rounded ${
                                item.method === "POST" ? "text-blue-600" : "text-emerald-600"
                              }`}
                            >
                              {item.method}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t text-[11px] text-slate-400">
              Target Host: api.iapfsai.com
            </div>
          </div>

          {/* CENTER COLUMN: Request Builder (5 Cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center gap-2">
              <span
                className={`font-mono text-xs font-bold px-2 py-1 rounded uppercase ${
                  selectedEndpoint.method === "POST" ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {selectedEndpoint.method}
              </span>
              <input
                type="text"
                readOnly
                value={selectedEndpoint.path}
                className="w-full text-xs font-mono font-semibold text-slate-800 bg-slate-50 px-2.5 py-1 rounded border border-slate-200"
              />
              <Button
                size="sm"
                disabled={loading}
                onClick={handleSendRequest}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 shrink-0 flex items-center gap-1.5"
              >
                {loading ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Send
              </Button>
            </div>

            <div className="p-4 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">JSON Request Payload</span>
                <button
                  onClick={() => {
                    try {
                      setRequestBody(JSON.stringify(JSON.parse(requestBody), null, 2))
                    } catch (e) {
                      toast("error", "Invalid JSON")
                    }
                  }}
                  className="text-[11px] text-blue-600 hover:underline font-semibold"
                >
                  Format JSON
                </button>
              </div>

              <textarea
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                rows={18}
                className="w-full flex-1 p-3 font-mono text-xs text-slate-800 bg-slate-900 text-emerald-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 border border-slate-800 leading-relaxed resize-none"
              />
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Headers: Content-Type: application/json · Bearer Token</span>
              <span>Authorization: Auto-injected</span>
            </div>
          </div>

          {/* RIGHT COLUMN: Response Viewer (4 Cols) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    response?.status === 200
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {response?.status} {response?.statusText}
                </span>
                <span className="text-xs text-slate-500 font-mono">{response?.duration}ms</span>
              </div>

              <Button variant="outline" size="sm" onClick={copyResponse} className="h-7 text-[11px]">
                <Copy className="w-3 h-3 mr-1" /> Copy
              </Button>
            </div>

            <div className="p-4 flex-1 flex flex-col">
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Response Body</span>
              <pre className="w-full flex-1 p-3 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-auto border border-slate-800 leading-relaxed">
                {JSON.stringify(response?.data, null, 2)}
              </pre>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Size: ~1.4 KB</span>
              <span>IRP Signature: RSA-SHA256 Valid</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
