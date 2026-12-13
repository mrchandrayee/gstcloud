"use client"

import { useCallback, useEffect, useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Activity, AlertTriangle, CheckCircle2, Clock, RefreshCw, Server, XCircle } from "lucide-react"

type HealthPayload = {
  status?: string
  engine?: string
  app?: string
  environment?: string
  timestamp?: string
}

const API_BASE_URL = process.env.NEXT_PUBLIC_GST_API_URL || "https://gstapi.iapfsai.com"

export default function ApiHealthPage() {
  const [loading, setLoading] = useState(false)
  const [health, setHealth] = useState<HealthPayload | null>(null)
  const [checkedAt, setCheckedAt] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const checkHealth = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`, { cache: "no-store" })
      if (!response.ok) throw new Error(`Health endpoint returned HTTP ${response.status}`)
      const payload = await response.json() as HealthPayload
      setHealth(payload)
      setCheckedAt(new Date().toISOString())
    } catch (err) {
      setHealth(null)
      setError(err instanceof Error ? err.message : "Unable to reach the backend health endpoint")
      setCheckedAt(new Date().toISOString())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void checkHealth()
  }, [checkHealth])

  const backendOnline = health?.status === "healthy"

  const services = [
    { name: "Hono backend health endpoint", status: backendOnline ? "Operational" : error ? "Unreachable" : "Checking", detail: health?.engine || "Live check" },
    { name: "Bank statement analysis API", status: "Configured", detail: "POST /api/bank-parser/analyze — heuristic analysis only" },
    { name: "Cloudflare D1 persistence", status: "Binding required", detail: "POST /api/statements/save — requires the configured D1 binding" },
    { name: "GSTN / NIC IRP gateway", status: "Not integrated", detail: "No live IRP submission adapter is present in this repository" },
    { name: "GSTIN registry lookup", status: "Not integrated", detail: "No live GSTN GSTIN lookup adapter is present" },
    { name: "E-Way Bill gateway", status: "Not integrated", detail: "No live NIC e-way bill adapter is present" },
    { name: "Webhook dispatch", status: "Not integrated", detail: "No persistent webhook delivery service is present" },
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "API Health & Status" }]} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">API Health & Integration Status</h1>
            <p className="mt-1 text-sm text-slate-500">Live check of the deployed IAPFSAI backend. External GST gateways are reported separately.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void checkHealth()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh status
          </Button>
        </div>

        <section className={`rounded-2xl border p-5 ${backendOnline ? "border-emerald-200 bg-emerald-50" : error ? "border-red-200 bg-red-50" : "border-slate-200 bg-slate-50"}`}>
          <div className="flex items-start gap-3">
            {backendOnline ? <CheckCircle2 className="mt-0.5 h-6 w-6 text-emerald-600" /> : error ? <XCircle className="mt-0.5 h-6 w-6 text-red-600" /> : <Activity className="mt-0.5 h-6 w-6 text-slate-500" />}
            <div className="min-w-0">
              <h2 className="font-semibold text-slate-900">{backendOnline ? "Backend is reachable" : error ? "Backend health check failed" : "Checking backend…"}</h2>
              <p className="mt-1 break-words text-sm text-slate-600">{error || (health ? `${health.app || "IAPFSAI GST API"} · ${health.environment || "environment unknown"}` : "Contacting the configured backend health endpoint.")}</p>
              <p className="mt-2 text-xs text-slate-500">Endpoint: {API_BASE_URL}/api/health</p>
            </div>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><Server className="h-4 w-4" /> Backend engine</div>
            <p className="mt-2 font-semibold text-slate-900">{health?.engine || "—"}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><Activity className="h-4 w-4" /> Environment</div>
            <p className="mt-2 font-semibold capitalize text-slate-900">{health?.environment || "Unknown"}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><Clock className="h-4 w-4" /> Last checked</div>
            <p className="mt-2 font-semibold text-slate-900">{checkedAt ? new Date(checkedAt).toLocaleString() : "—"}</p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Service availability</h2>
            <p className="mt-1 text-xs text-slate-500">Only the backend health endpoint is actively probed. Other statuses reflect repository implementation, not uptime monitoring.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {services.map((service) => (
              <div key={service.name} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{service.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{service.detail}</p>
                </div>
                <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  service.status === "Operational" ? "bg-emerald-100 text-emerald-700" :
                  service.status === "Unreachable" ? "bg-red-100 text-red-700" :
                  service.status === "Not integrated" ? "bg-amber-100 text-amber-800" :
                  "bg-slate-100 text-slate-700"
                }`}>
                  {service.status === "Operational" ? <CheckCircle2 className="h-3.5 w-3.5" /> :
                   service.status === "Unreachable" ? <XCircle className="h-3.5 w-3.5" /> :
                   <AlertTriangle className="h-3.5 w-3.5" />}
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <p className="text-xs leading-relaxed text-slate-500">
          This page intentionally does not display fabricated uptime, latency percentiles or “all systems operational” claims. Live GSTN/IRP operations require an approved provider connection, credentials, and separately implemented integration adapters.
        </p>
      </div>
    </AppLayout>
  )
}
