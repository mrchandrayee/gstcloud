"use client"
import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Modal } from "@/components/ui/modal"
import { EmptyState } from "@/components/ui/empty-state"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { MOCK_API_LOGS } from "@/lib/mock/developer"
import { ApiLog } from "@/types/developer"
import { Search, Eye, Copy, Check, RefreshCw, Download, ScrollText } from "lucide-react"
import Link from "next/link"

const METHOD_VARIANTS: Record<string, "success" | "info" | "warning" | "error"> = {
  GET: "success", POST: "info", PUT: "warning", DELETE: "error", PATCH: "warning",
}

export default function LogsPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [envFilter, setEnvFilter] = useState("")
  const [methodFilter, setMethodFilter] = useState("")
  const [inspecting, setInspecting] = useState<ApiLog | null>(null)
  const [copiedId, setCopiedId] = useState("")

  const filtered = useMemo(() => {
    return MOCK_API_LOGS.filter((log) => {
      if (statusFilter === "success" && log.statusCode >= 400) return false
      if (statusFilter === "error" && log.statusCode < 400) return false
      if (envFilter && log.environment !== envFilter) return false
      if (methodFilter && log.method !== methodFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return log.requestId.toLowerCase().includes(q) ||
          log.endpoint.toLowerCase().includes(q) ||
          (log.gstin?.toLowerCase().includes(q) ?? false) ||
          (log.errorCode?.toLowerCase().includes(q) ?? false)
      }
      return true
    })
  }, [search, statusFilter, envFilter, methodFilter])

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id)
    setCopiedId(id)
    setTimeout(() => setCopiedId(""), 2000)
  }

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Request Logs" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Request Logs</h1>
          <p className="text-sm text-gray-500 mt-0.5">Every API call made with your credentials</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><RefreshCw className="w-4 h-4" />Refresh</Button>
          <Button variant="outline" size="sm"><Download className="w-4 h-4" />Export</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: "Total", value: MOCK_API_LOGS.length },
          { label: "Success (2xx)", value: MOCK_API_LOGS.filter((l) => l.statusCode < 300).length, color: "text-green-600" },
          { label: "Errors (4xx/5xx)", value: MOCK_API_LOGS.filter((l) => l.statusCode >= 400).length, color: "text-red-600" },
          { label: "Avg Latency", value: `${Math.round(MOCK_API_LOGS.reduce((s, l) => s + l.responseTimeMs, 0) / MOCK_API_LOGS.length)}ms` },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={`text-xl font-bold ${s.color ?? "text-gray-900"}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search request ID, endpoint, GSTIN…" value={search}
              onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[{ value: "", label: "All Statuses" }, { value: "success", label: "Success (2xx)" }, { value: "error", label: "Errors (4xx/5xx)" }]} />
          <Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}
            options={[{ value: "", label: "All Methods" }, { value: "GET", label: "GET" }, { value: "POST", label: "POST" }, { value: "PUT", label: "PUT" }]} />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState icon={ScrollText} title="No logs found" description="Adjust your filters or make some API calls." />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {["Request ID", "Endpoint", "GSTIN", "Status", "Latency", "Time", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setInspecting(log)}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono text-gray-600">{log.requestId.slice(0, 20)}…</code>
                      <button onClick={(e) => { e.stopPropagation(); copyId(log.requestId) }}
                        className="text-gray-400 hover:text-gray-600">
                        {copiedId === log.requestId ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={METHOD_VARIANTS[log.method] ?? "default"}>{log.method}</Badge>
                      <code className="text-xs font-mono text-gray-700">{log.endpoint}</code>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <code className="text-xs font-mono text-gray-500">{log.gstin ?? "—"}</code>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      log.statusCode < 300 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                    }`}>
                      {log.statusCode}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`text-xs font-mono font-medium ${log.responseTimeMs > 1000 ? "text-amber-600" : "text-gray-700"}`}>
                      {log.responseTimeMs}ms
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">{log.timestamp.slice(11, 19)}</td>
                  <td className="px-4 py-3.5">
                    <Button size="xs" variant="ghost" onClick={(e) => { e.stopPropagation(); setInspecting(log) }}>
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail drawer/modal */}
      <Modal
        open={!!inspecting}
        onClose={() => setInspecting(null)}
        title={inspecting?.requestId.slice(0, 28) + "…"}
        description={`${inspecting?.method} ${inspecting?.endpoint}`}
        size="lg"
      >
        {inspecting && (
          <div className="space-y-5">
            {/* Meta */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              {[
                { label: "Status", value: String(inspecting.statusCode), color: inspecting.statusCode < 300 ? "text-green-700" : "text-red-700" },
                { label: "Latency", value: `${inspecting.responseTimeMs}ms` },
                { label: "Environment", value: inspecting.environment },
                { label: "Timestamp", value: inspecting.timestamp.slice(0, 16) },
              ].map((m) => (
                <div key={m.label} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">{m.label}</p>
                  <p className={`font-semibold ${m.color ?? "text-gray-900"}`}>{m.value}</p>
                </div>
              ))}
            </div>

            {inspecting.errorCode && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm font-semibold text-red-900">{inspecting.errorCode}</p>
                <p className="text-sm text-red-700 mt-0.5">{inspecting.errorMessage}</p>
              </div>
            )}

            <Tabs defaultValue="response">
              <TabsList variant="pills">
                <TabsTrigger value="response" variant="pills">Response</TabsTrigger>
                <TabsTrigger value="request" variant="pills">Request</TabsTrigger>
              </TabsList>
              <TabsContent value="response" className="mt-3">
                <pre className="bg-gray-950 text-green-400 text-xs font-mono p-4 rounded-xl overflow-x-auto">
                  {JSON.stringify(inspecting.responseBody ?? {}, null, 2)}
                </pre>
              </TabsContent>
              <TabsContent value="request" className="mt-3">
                <pre className="bg-gray-950 text-blue-400 text-xs font-mono p-4 rounded-xl overflow-x-auto">
                  {JSON.stringify(inspecting.requestBody ?? {}, null, 2)}
                </pre>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </Modal>
    </DeveloperLayout>
  )
}
