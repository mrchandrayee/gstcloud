"use client"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { StatCard } from "@/components/data-display/stat-card"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/feedback/alert"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Activity, CheckCircle, AlertTriangle, Zap, Terminal, ScrollText, BookOpen, Webhook, ArrowRight } from "lucide-react"
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import Link from "next/link"

const chartData = [
  { date: "Jan 9", successful: 145, failed: 2 },
  { date: "Jan 10", successful: 182, failed: 1 },
  { date: "Jan 11", successful: 138, failed: 3 },
  { date: "Jan 12", successful: 201, failed: 0 },
  { date: "Jan 13", successful: 178, failed: 2 },
  { date: "Jan 14", successful: 215, failed: 1 },
  { date: "Jan 15", successful: 188, failed: 1 },
]

const recentErrors = [
  { endpoint: "POST /invoice/generate", code: "INVALID_GSTIN", time: "2024-01-15T10:22:00", env: "sandbox" },
  { endpoint: "GET /gstin/07AAGFF2194N1Z1", code: "GSTIN_NOT_FOUND", time: "2024-01-14T16:40:00", env: "sandbox" },
  { endpoint: "POST /invoice/cancel", code: "IRN_ALREADY_CANCELLED", time: "2024-01-13T11:15:00", env: "sandbox" },
]

const services = [
  { name: "Authentication", status: "operational" },
  { name: "IRN API", status: "operational" },
  { name: "GSTIN API", status: "operational" },
  { name: "E-Way Bill API", status: "degraded" },
]

export default function DeveloperDashboardPage() {
  const { user, activeWorkspace } = useWorkspaceStore()
  const env = activeWorkspace?.environment ?? "sandbox"

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard" }]}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">API Dashboard</h1>
          </div>
          <p className="text-gray-500 text-sm">
            {activeWorkspace?.organization.name} · Connected App
          </p>
        </div>
      </div>

      {env === "production" && (
        <Alert variant="error" className="mb-6">
          <strong>Production environment active.</strong> All API calls affect real GSTN records and generate legal documents.
        </Alert>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <StatCard title="Requests Today" value="188" icon={Activity} iconColor="blue" />
        <StatCard title="Success Rate" value="99.5%" icon={CheckCircle} iconColor="green" trend={{ value: 0.3 }} />
        <StatCard title="Failed" value="1" icon={AlertTriangle} iconColor="red" />
        <StatCard title="Avg Latency" value="423ms" icon={Zap} iconColor="amber" />
        <StatCard title="Test GSTINs" value="2" iconColor="navy" />
        <StatCard title="Quota Used" value="12.5%" subtitle="1,247 / 10,000" iconColor="purple" />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">API Requests — Last 7 Days</h2>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />Successful</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />Failed</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gF" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
            <Area type="monotone" dataKey="successful" stroke="#3B82F6" fill="url(#gS)" strokeWidth={2} dot={false} name="Successful" />
            <Area type="monotone" dataKey="failed" stroke="#EF4444" fill="url(#gF)" strokeWidth={2} dot={false} name="Failed" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Recent errors */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Recent Errors</h2>
            <Link href="/developer/logs?status=failed" className="text-sm text-blue-600 font-medium flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentErrors.map((err, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-gray-700 truncate">{err.endpoint}</p>
                  <p className="text-xs font-semibold text-red-600 mt-0.5">{err.code}</p>
                </div>
                <span className="text-xs text-gray-400 shrink-0">{err.time.slice(11, 16)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System status */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">System Status</h2>
          <div className="space-y-2">
            {services.map((s) => (
              <div key={s.name} className={`flex items-center justify-between p-3 rounded-lg ${s.status === "degraded" ? "bg-amber-50" : "bg-gray-50"}`}>
                <span className="text-sm font-medium text-gray-900">{s.name}</span>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${s.status === "operational" ? "bg-green-500" : "bg-amber-500"}`} />
                  <span className={`text-xs font-medium ${s.status === "operational" ? "text-green-700" : "text-amber-700"}`}>
                    {s.status === "operational" ? "Operational" : "Degraded"}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">Status updated every 60 seconds · <Link href="/developer/sandbox" className="text-blue-500">View history</Link></p>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "API Playground", href: "/developer/playground", icon: Terminal, color: "purple" },
          { label: "Request Logs", href: "/developer/logs", icon: ScrollText, color: "blue" },
          { label: "API Docs", href: "/developer/docs", icon: BookOpen, color: "navy" },
          { label: "Webhooks", href: "/developer/webhooks", icon: Webhook, color: "amber" },
        ].map((a) => (
          <Link
            key={a.label}
            href={a.href}
            className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
          >
            <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
              <a.icon className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">{a.label}</span>
          </Link>
        ))}
      </div>
    </DeveloperLayout>
  )
}
