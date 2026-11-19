"use client"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/toast"
import { MOCK_SYSTEM_HEALTH } from "@/lib/mock/admin"
import { CheckCircle, AlertTriangle, XCircle, Server, Activity, RefreshCw } from "lucide-react"
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"

const latencyData = [
  { time: "08:00", irn: 1247, gstin: 423, auth: 189 },
  { time: "09:00", irn: 1180, gstin: 380, auth: 165 },
  { time: "10:00", irn: 1320, gstin: 410, auth: 175 },
  { time: "11:00", irn: 1450, gstin: 450, auth: 190 },
  { time: "12:00", irn: 980, gstin: 320, auth: 145 },
  { time: "13:00", irn: 890, gstin: 310, auth: 140 },
  { time: "14:00", irn: 1500, gstin: 460, auth: 195 },
]

const statusCfg = {
  operational: { label: "Operational", variant: "success" as const, icon: CheckCircle, color: "text-green-500", bg: "bg-green-50" },
  degraded: { label: "Degraded", variant: "warning" as const, icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50" },
  offline: { label: "Offline", variant: "error" as const, icon: XCircle, color: "text-red-500", bg: "bg-red-50" },
}

export default function SystemHealthPage() {
  const { success } = useToast()
  const allOperational = MOCK_SYSTEM_HEALTH.every((s) => s.status === "operational")

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "System Health" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
          <p className="text-sm text-gray-500 mt-0.5">Real-time platform infrastructure status</p>
        </div>
        <div className="flex items-center gap-2">
          {allOperational ? (
            <Badge variant="success" className="text-sm px-3 py-1.5" dot>All Systems Operational</Badge>
          ) : (
            <Badge variant="warning" className="text-sm px-3 py-1.5" dot>Partial Degradation</Badge>
          )}
          <Button variant="outline" size="sm" onClick={() => success("Refreshed", "Health status updated.")}><RefreshCw className="w-4 h-4" />Refresh</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {MOCK_SYSTEM_HEALTH.map((svc) => {
          const cfg = statusCfg[svc.status]
          return (
            <div key={svc.name} className={`bg-white border-2 rounded-xl p-4 ${svc.status === "degraded" ? "border-amber-200" : svc.status === "offline" ? "border-red-200" : "border-gray-200"}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 ${cfg.bg} rounded-lg flex items-center justify-center`}>
                    <cfg.icon className={`w-4 h-4 ${cfg.color}`} />
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{svc.name}</p>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs"><span className="text-gray-400">Status</span><Badge variant={cfg.variant} dot>{cfg.label}</Badge></div>
                <div className="flex justify-between text-xs"><span className="text-gray-400">Uptime 30d</span><span className="font-medium text-gray-700">{svc.uptime30d}%</span></div>
                <div className="flex justify-between text-xs"><span className="text-gray-400">Avg Latency</span><span className="font-medium text-gray-700">{svc.avgResponseMs}ms</span></div>
                {svc.lastIncident && <p className="text-xs text-amber-600 mt-1">{svc.lastIncident}</p>}
              </div>
            </div>
          )
        })}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">API Latency — Today</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={latencyData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey="irn" stroke="#2563EB" strokeWidth={2} dot={false} name="IRN API" />
            <Line type="monotone" dataKey="gstin" stroke="#16A34A" strokeWidth={2} dot={false} name="GSTIN API" />
            <Line type="monotone" dataKey="auth" stroke="#D97706" strokeWidth={2} dot={false} name="Auth API" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Maintenance Mode</h3>
        <p className="text-sm text-gray-500 mb-3">Enable maintenance mode to show a branded maintenance page to all users. All API access will be blocked.</p>
        <Button variant="danger" size="sm" onClick={() => success("Maintenance Mode Enabled", "All users will see the maintenance page. (Simulated)")}>Enable Maintenance Mode</Button>
      </div>
    </AdminLayout>
  )
}
