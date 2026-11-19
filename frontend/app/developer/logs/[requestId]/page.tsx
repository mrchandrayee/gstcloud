"use client"
import { useParams, useRouter } from "next/navigation"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { MOCK_API_LOGS } from "@/lib/mock/developer"
import { Copy, Check, ArrowLeft } from "lucide-react"
import { useState } from "react"

const METHOD_COLORS: Record<string, string> = {
  GET: "text-green-700 bg-green-50 border-green-200",
  POST: "text-blue-700 bg-blue-50 border-blue-200",
  PUT: "text-amber-700 bg-amber-50 border-amber-200",
  DELETE: "text-red-700 bg-red-50 border-red-200",
}

export default function LogDetailPage() {
  const { requestId } = useParams<{ requestId: string }>()
  const router = useRouter()
  const [copied, setCopied] = useState(false)

  const log = MOCK_API_LOGS.find((l) => l.requestId === requestId || l.id === requestId)

  if (!log) {
    return (
      <DeveloperLayout>
        <div className="text-center py-16">
          <p className="text-gray-500">Request log not found.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" />Go Back
          </Button>
        </div>
      </DeveloperLayout>
    )
  }

  const copy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <DeveloperLayout breadcrumbs={[
      { label: "Dashboard", href: "/developer/dashboard" },
      { label: "Logs", href: "/developer/logs" },
      { label: log.requestId.slice(0, 20) + "…" },
    ]}>
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4" />Back
        </Button>
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-lg font-bold text-gray-900 font-mono">{log.requestId}</h1>
            <button onClick={() => copy(log.requestId)} className="p-1 hover:bg-gray-100 rounded">
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
            </button>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${METHOD_COLORS[log.method]}`}>{log.method}</span>
            <code className="text-sm font-mono text-gray-700">{log.endpoint}</code>
          </div>
        </div>
      </div>

      {/* Meta cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {[
          { label: "HTTP Status", value: String(log.statusCode), color: log.statusCode < 300 ? "text-green-700" : "text-red-700" },
          { label: "Latency", value: `${log.responseTimeMs}ms` },
          { label: "Environment", value: log.environment, color: log.environment === "sandbox" ? "text-amber-700" : "text-green-700" },
          { label: "GSTIN", value: log.gstin ?? "—" },
          { label: "Timestamp", value: log.timestamp.slice(0, 16).replace("T", " ") },
        ].map((m) => (
          <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-400 mb-1">{m.label}</p>
            <p className={`text-sm font-semibold truncate ${m.color ?? "text-gray-900"}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Error section */}
      {log.errorCode && (
        <div className="p-5 bg-red-50 border border-red-200 rounded-xl mb-5">
          <h3 className="text-sm font-semibold text-red-900 mb-1">Error: {log.errorCode}</h3>
          <p className="text-sm text-red-700">{log.errorMessage}</p>
        </div>
      )}

      {/* JSON Tabs */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <Tabs defaultValue="response">
          <div className="border-b border-gray-100 px-5">
            <TabsList variant="underline">
              <TabsTrigger value="response" variant="underline">Response</TabsTrigger>
              <TabsTrigger value="request" variant="underline">Request</TabsTrigger>
              <TabsTrigger value="headers" variant="underline">Headers</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="response" className="p-5">
            <pre className="bg-gray-950 text-green-400 text-xs font-mono p-4 rounded-xl overflow-x-auto max-h-96">
              {JSON.stringify(log.responseBody ?? { message: "No response body" }, null, 2)}
            </pre>
          </TabsContent>
          <TabsContent value="request" className="p-5">
            {log.requestBody ? (
              <pre className="bg-gray-950 text-blue-400 text-xs font-mono p-4 rounded-xl overflow-x-auto max-h-96">
                {JSON.stringify(log.requestBody, null, 2)}
              </pre>
            ) : (
              <p className="text-sm text-gray-500 text-center py-6">No request body (GET request)</p>
            )}
          </TabsContent>
          <TabsContent value="headers" className="p-5">
            <div className="space-y-2 font-mono text-xs">
              {[
                ["Authorization", "Bearer [masked]"],
                ["Content-Type", "application/json"],
                ["Accept", "application/json"],
                ["x-api-version", "1"],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-3">
                  <span className="text-blue-600 w-44 shrink-0">{k}:</span>
                  <span className="text-gray-700">{v}</span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DeveloperLayout>
  )
}
