"use client"
import { useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { StatCard } from "@/components/data-display/stat-card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { MOCK_USAGE_7D, MOCK_ENDPOINT_USAGE } from "@/lib/mock/developer"
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line,
} from "recharts"
import { Activity, CheckCircle, AlertTriangle, Zap, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function AnalyticsPage() {
  const [range, setRange] = useState("7d")

  const totals = MOCK_USAGE_7D.reduce((acc, d) => ({
    total: acc.total + d.total, success: acc.success + d.success,
    errors: acc.errors + d.errors, avgLatency: acc.avgLatency + d.avgLatencyMs,
  }), { total: 0, success: 0, errors: 0, avgLatency: 0 })

  const avgLatency = Math.round(totals.avgLatency / MOCK_USAGE_7D.length)
  const successRate = ((totals.success / totals.total) * 100).toFixed(1)

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Analytics" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">API Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Usage metrics for your sandbox environment</p>
        </div>
        <Tabs value={range} onChange={setRange}>
          <TabsList variant="solid">
            <TabsTrigger value="7d" variant="solid">7D</TabsTrigger>
            <TabsTrigger value="30d" variant="solid">30D</TabsTrigger>
            <TabsTrigger value="90d" variant="solid">90D</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard title="Total Requests" value={totals.total.toLocaleString("en-IN")} icon={Activity} iconColor="blue" trend={{ value: 12, label: "vs prev" }} />
        <StatCard title="Successful" value={totals.success.toLocaleString("en-IN")} icon={CheckCircle} iconColor="green" />
        <StatCard title="Errors" value={totals.errors} icon={AlertTriangle} iconColor="red" />
        <StatCard title="Success Rate" value={`${successRate}%`} icon={TrendingUp} iconColor="green" />
        <StatCard title="Avg Latency" value={`${avgLatency}ms`} icon={Zap} iconColor="amber" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Volume */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Request Volume</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MOCK_USAGE_7D} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gS2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gE2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="success" stroke="#2563EB" fill="url(#gS2)" strokeWidth={2} dot={false} name="Success" />
              <Area type="monotone" dataKey="errors" stroke="#EF4444" fill="url(#gE2)" strokeWidth={2} dot={false} name="Errors" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Latency */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Average Latency (ms)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={MOCK_USAGE_7D} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Line type="monotone" dataKey="avgLatencyMs" stroke="#D97706" strokeWidth={2.5} dot={{ r: 4 }} name="Avg Latency (ms)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Endpoint breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Calls by Endpoint</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_ENDPOINT_USAGE.slice(0, 6)} layout="vertical" margin={{ left: 20, right: 20 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="endpoint" tick={{ fontSize: 10, fill: "#64748b" }} tickLine={false} axisLine={false} width={120} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="calls" fill="#2563EB" radius={[0, 6, 6, 0]} name="Calls" maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Endpoint Performance</h3>
          </div>
          <table className="w-full text-xs">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Endpoint", "Calls", "Avg ms", "Error %"].map((h) => (
                  <th key={h} className="px-4 py-2 text-left font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {MOCK_ENDPOINT_USAGE.map((ep) => (
                <tr key={ep.endpoint} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <Badge variant={ep.method === "GET" ? "success" : "info"} className="text-xs">{ep.method}</Badge>
                      <code className="font-mono text-gray-700 text-xs">{ep.endpoint}</code>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-gray-900">{ep.calls.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-2.5">
                    <span className={ep.avgLatencyMs > 1000 ? "text-amber-600 font-medium" : "text-gray-700"}>
                      {ep.avgLatencyMs}ms
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={ep.errorRate > 3 ? "text-red-600 font-medium" : "text-gray-500"}>
                      {ep.errorRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DeveloperLayout>
  )
}
