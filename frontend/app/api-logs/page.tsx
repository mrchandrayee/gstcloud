"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import { Modal } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { mockApiLogs, mockGstins } from "@/lib/mock-data"
import { ApiLog } from "@/types"
import {
  Activity,
  Search,
  Filter,
  Copy,
  RotateCcw,
  ExternalLink,
  Code2,
  Clock,
  Download,
  AlertTriangle,
} from "lucide-react"

export default function ApiLogsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [logs, setLogs] = useState<ApiLog[]>(mockApiLogs)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [envFilter, setEnvFilter] = useState("all")
  const [selectedLog, setSelectedLog] = useState<ApiLog | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.requestId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.gstin && log.gstin.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "200"
        ? log.status === 200
        : log.status !== 200

    const matchesEnv = envFilter === "all" || log.environment === envFilter

    return matchesSearch && matchesStatus && matchesEnv
  })

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast("success", "Copied", `${label} copied to clipboard.`)
  }

  const handleRetry = (log: ApiLog) => {
    toast("info", "Retrying Request", `Replaying ${log.endpoint} with Trace ID ${log.requestId}...`)
    setTimeout(() => {
      toast("success", "Replay Succeeded", "HTTP 200 OK returned.")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "API Request Logs" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">API Gateway Logs</h1>
            <p className="text-sm text-slate-500 mt-1">
              Inspect raw HTTP request payloads, headers, latency breakdown, and NIC error response traces.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const csv = "Timestamp,RequestID,Endpoint,Method,GSTIN,Status,Latency\n" +
                  filteredLogs.map(l => `"${l.timestamp}","${l.requestId}","${l.endpoint}","${l.method}","${l.gstin || ''}",${l.status},${l.responseTime}`).join("\n")
                const blob = new Blob([csv], { type: "text/csv" })
                const url = URL.createObjectURL(blob)
                const a = document.createElement("a")
                a.href = url
                a.download = `API_Logs_${Date.now()}.csv`
                a.click()
                toast("success", "Logs Exported", "Exported logs as CSV.")
              }}
              className="text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" /> Export Logs
            </Button>
            <Link href="/api-explorer">
              <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold">
                Test In Explorer
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Request ID, GSTIN, Endpoint..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
              >
                <option value="all">All HTTP Codes</option>
                <option value="200">200 OK (Success)</option>
                <option value="400">4xx / 5xx (Errors)</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Env:</span>
              <select
                value={envFilter}
                onChange={(e) => setEnvFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
              >
                <option value="all">All Environments</option>
                <option value="production">Production</option>
                <option value="sandbox">Sandbox</option>
              </select>
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Trace / Request ID</th>
                  <th className="py-3 px-4">HTTP Method & Path</th>
                  <th className="py-3 px-4">GSTIN</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Latency</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toISOString().slice(11,19)}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-700">
                      <button
                        onClick={() => copyText(log.requestId, "Request ID")}
                        className="hover:underline flex items-center gap-1 text-slate-600 hover:text-blue-600"
                      >
                        {log.requestId.slice(0, 16)}...
                        <Copy className="w-3 h-3 text-slate-400" />
                      </button>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 mr-1.5 text-blue-700">
                        {log.method}
                      </span>
                      {log.endpoint}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{log.gstin || "—"}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          log.status === 200
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-red-50 text-red-800 border-red-200"
                        }`}
                      >
                        {log.status} {log.status === 200 ? "OK" : "ERR"}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-700">{log.responseTime}ms</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedLog(log)
                            setIsDetailModalOpen(true)
                          }}
                          className="h-7 px-2.5 text-[11px] font-medium"
                        >
                          Inspect
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRetry(log)}
                          className="h-7 px-2 text-[11px] text-slate-600 hover:text-blue-600"
                          title="Retry Request"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Inspection Modal */}
        <Modal
          open={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`API Request Detail: ${selectedLog?.requestId}`}
          size="lg"
        >
          {selectedLog && (
            <div className="p-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-50 rounded-xl border text-slate-700">
                <div>
                  <span className="text-slate-400 block text-[11px]">HTTP Method:</span>
                  <span className="font-bold font-mono text-blue-600">{selectedLog.method}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Status Code:</span>
                  <span className={`font-bold font-mono ${selectedLog.status === 200 ? "text-emerald-600" : "text-red-600"}`}>
                    {selectedLog.status}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Duration:</span>
                  <span className="font-mono font-medium">{selectedLog.responseTime} ms</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Environment:</span>
                  <span className="font-bold uppercase text-slate-900">{selectedLog.environment}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-1">Request Endpoint:</h4>
                <p className="font-mono bg-slate-100 p-2 rounded text-slate-800">{selectedLog.endpoint}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-1">Request Payload:</h4>
                <pre className="bg-slate-900 text-emerald-400 p-3 rounded-xl font-mono overflow-auto max-h-48 text-[11px]">
                  {JSON.stringify(
                    selectedLog.request || {
                      gstin: selectedLog.gstin,
                      source: "api_gateway_ingress",
                      timestamp: selectedLog.timestamp,
                    },
                    null,
                    2
                  )}
                </pre>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-1">Response Payload:</h4>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono overflow-auto max-h-48 text-[11px]">
                  {JSON.stringify(
                    selectedLog.response || {
                      success: selectedLog.status === 200,
                      ackNo: 1829401928471,
                      irn: "3490b8f0923a1029384710293847102938471029384710293847102938471029",
                      signedStatus: "VALID_NIC_SIGNATURE",
                    },
                    null,
                    2
                  )}
                </pre>
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <Link href={`/api-logs/${selectedLog.requestId}`}>
                  <Button variant="outline" size="sm" className="text-xs">
                    Open Dedicated Trace Page <ExternalLink className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
                <Button size="sm" className="bg-blue-600 text-white" onClick={() => setIsDetailModalOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AppLayout>
  )
}
