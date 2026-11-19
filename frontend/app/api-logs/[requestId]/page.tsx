"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/toast"
import { mockApiLogs } from "@/lib/mock-data"
import {
  Activity,
  Copy,
  RotateCcw,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  FileCode,
} from "lucide-react"

export default function ApiLogDetailPage() {
  const { requestId } = useParams<{ requestId: string }>()
  const { toast, success, error: toastError, warning, info } = useToast()

  const log = mockApiLogs.find((l) => l.requestId === requestId) || mockApiLogs[0]

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast("success", "Copied", `${label} copied to clipboard.`)
  }

  const handleRetry = () => {
    toast("info", "Retrying API Request", `Replaying trace ${log.requestId}...`)
    setTimeout(() => {
      toast("success", "Execution Completed", "HTTP 200 OK returned.")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "API Logs", href: "/api-logs" },
            { label: `Trace ${log.requestId.slice(0, 16)}...` },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/api-logs">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold font-mono text-slate-900">{log.requestId}</h1>
                <StatusBadge status={log.status === 200 ? "active" : "failed"} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {new Date(log.timestamp).toISOString().slice(0,19).replace("T"," ")} · Environment: <span className="uppercase font-semibold">{log.environment}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(log.requestId, "Trace ID")}
              className="text-xs"
            >
              <Copy className="w-3.5 h-3.5 mr-1" /> Copy ID
            </Button>
            <Button size="sm" onClick={handleRetry} className="bg-blue-600 text-white text-xs font-semibold">
              <RotateCcw className="w-3.5 h-3.5 mr-1" /> Replay Call
            </Button>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs font-semibold uppercase">Endpoint</span>
            <p className="text-sm font-bold font-mono text-slate-800 mt-1">{log.endpoint}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs font-semibold uppercase">HTTP Method</span>
            <p className="text-sm font-bold font-mono text-blue-600 mt-1">{log.method}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs font-semibold uppercase">Gateway Latency</span>
            <p className="text-sm font-bold font-mono text-slate-800 mt-1">{log.responseTime} ms</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs font-semibold uppercase">Target GSTIN</span>
            <p className="text-sm font-bold font-mono text-slate-800 mt-1">{log.gstin || "N/A"}</p>
          </div>
        </div>

        {/* Payload Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <Tabs defaultValue="request" className="space-y-4">
            <TabsList className="bg-slate-100 p-1 rounded-xl">
              <TabsTrigger value="request">Request Payload</TabsTrigger>
              <TabsTrigger value="response">Response Data</TabsTrigger>
              <TabsTrigger value="headers">HTTP Headers</TabsTrigger>
              <TabsTrigger value="error">Error Diagnosis</TabsTrigger>
            </TabsList>

            <TabsContent value="request" className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase">Input JSON</span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => copyToClipboard(JSON.stringify(log.request || { sample: "request_payload" }, null, 2), "Request")}
                >
                  <Copy className="w-3 h-3 mr-1" /> Copy
                </Button>
              </div>
              <pre className="p-4 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl overflow-auto max-h-96 leading-relaxed">
                {JSON.stringify(
                  log.request || {
                    DocDtls: { Typ: "INV", No: "INV/2025/001", Dt: "15/01/2025" },
                    SellerDtls: { Gstin: log.gstin, LglNm: "ACME Technologies Ltd" },
                    BuyerDtls: { Gstin: "29AAFCD5862R1ZR", LglNm: "Tech Corp Hub" },
                    ValDtls: { TotInvVal: 118000 }
                  },
                  null,
                  2
                )}
              </pre>
            </TabsContent>

            <TabsContent value="response" className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase">IRP Response Body</span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => copyToClipboard(JSON.stringify(log.response || { sample: "response_payload" }, null, 2), "Response")}
                >
                  <Copy className="w-3 h-3 mr-1" /> Copy
                </Button>
              </div>
              <pre className="p-4 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl overflow-auto max-h-96 leading-relaxed">
                {JSON.stringify(
                  log.response || {
                    success: log.status === 200,
                    status: log.status === 200 ? "ACT" : "FAILED",
                    ackNo: 1982019481928,
                    ackDt: new Date(log.timestamp).toISOString(),
                    irn: "3490b8f0923a1029384710293847102938471029384710293847102938471029",
                    signedInvoice: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
                    signedQRCode: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
                  },
                  null,
                  2
                )}
              </pre>
            </TabsContent>

            <TabsContent value="headers" className="space-y-2">
              <div className="divide-y divide-slate-100 font-mono text-xs border rounded-xl p-4 bg-slate-50">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Host:</span>
                  <span className="font-semibold text-slate-800">api.iapfsai.com</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Authorization:</span>
                  <span className="text-slate-800">Bearer eyJhbGciOiJSUzI1Ni... (Masked)</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Content-Type:</span>
                  <span className="text-slate-800">application/json; charset=utf-8</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">X-IAPFSAI-Trace-ID:</span>
                  <span className="font-bold text-blue-600">{log.requestId}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">X-NIC-Gateway-Route:</span>
                  <span className="text-slate-800">irp-node-03-mumbai</span>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="error" className="space-y-3">
              {log.status === 200 ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>No errors detected. Upstream NIC signature verified successfully.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      Error Code: ERR_NIC_VAL_2190
                    </p>
                    <p>The total invoice value does not match the computed sum of line items + GST.</p>
                  </div>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800">
                    <p className="font-bold">Recommended Resolution:</p>
                    <p className="mt-0.5">Ensure ValDtls.TotInvVal equals AssVal + CgstVal + SgstVal + IgstVal + CesVal ± ₹1.00 roundoff.</p>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  )
}
