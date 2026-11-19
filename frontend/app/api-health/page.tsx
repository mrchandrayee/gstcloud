"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/components/dashboard/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { CheckCircle2, AlertTriangle, Activity, Server, Clock, RefreshCw } from "lucide-react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts"

export default function ApiHealthPage() {
  const [refreshing, setRefreshing] = useState(false)

  const latencyHistory = [
    { time: "10:00", p50: 24, p95: 42, p99: 68 },
    { time: "11:00", p50: 28, p95: 45, p99: 72 },
    { time: "12:00", p50: 35, p95: 58, p99: 90 },
    { time: "13:00", p50: 30, p95: 48, p99: 80 },
    { time: "14:00", p50: 26, p95: 44, p99: 70 },
    { time: "15:00", p50: 28, p95: 46, p99: 75 },
    { time: "16:00", p50: 25, p95: 40, p99: 65 },
  ]

  const services = [
    { name: "Authentication & Bearer Token Service", status: "Operational", uptime: "100%", latency: "24ms" },
    { name: "IRN Generation (NIC IRP Gateway)", status: "Operational", uptime: "99.98%", latency: "38ms" },
    { name: "IRN Cancellation & Lookup API", status: "Operational", uptime: "99.95%", latency: "30ms" },
    { name: "GSTIN Registry Lookup & Search", status: "Operational", uptime: "99.90%", latency: "42ms" },
    { name: "E-Way Bill Generation Gateway", status: "Operational", uptime: "99.92%", latency: "58ms" },
    { name: "Webhook Dispatch Engine", status: "Operational", uptime: "100%", latency: "18ms" },
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "API Health & Uptime" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">API Gateway Status & Health</h1>
            <p className="text-sm text-slate-500 mt-1">
              Live operational metrics, latency percentiles, and government upstream connectivity.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setRefreshing(true)
              setTimeout(() => setRefreshing(false), 500)
            }}
            className="text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh Metrics
          </Button>
        </div>

        {/* Global Status Banner */}
        <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-emerald-900">All Core Systems Operational</h2>
              <p className="text-xs text-emerald-700">99.98% overall uptime recorded in the last 90 calendar days.</p>
            </div>
          </div>
          <span className="hidden sm:inline-block px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold">
            SLA Compliant
          </span>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard title="System Uptime" value="99.98%" subtitle="Last 90 days" icon={<Activity className="w-5 h-5 text-emerald-600" />} />
          <StatCard title="Avg Latency (p50)" value="28 ms" subtitle="NIC Proxy" icon={<Clock className="w-5 h-5 text-blue-600" />} />
          <StatCard title="Peak Latency (p99)" value="68 ms" subtitle="Heavy traffic hours" icon={<Server className="w-5 h-5 text-purple-600" />} />
          <StatCard title="Incident Count" value="0" subtitle="Past 30 days" icon={<CheckCircle2 className="w-5 h-5 text-teal-600" />} />
        </div>

        {/* Latency Percentiles Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-1">Latency Percentile Stream (ms)</h3>
          <p className="text-xs text-slate-500 mb-6">Median (p50), 95th percentile (p95), and 99th percentile (p99) network response times.</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={latencyHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    color: "#fff",
                    borderRadius: "8px",
                    fontSize: "12px",
                    border: "none",
                  }}
                />
                <Line type="monotone" dataKey="p50" name="p50 (Median)" stroke="#2563eb" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p95" name="p95" stroke="#f59e0b" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p99" name="p99 (Peak)" stroke="#ef4444" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Microservices List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Individual Subsystem Availability</h3>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {services.map((svc, idx) => (
              <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50">
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-800 text-sm">{svc.name}</p>
                  <p className="text-slate-500">Latency: {svc.latency} · 30-day Availability: {svc.uptime}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="font-semibold text-emerald-700">{svc.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
