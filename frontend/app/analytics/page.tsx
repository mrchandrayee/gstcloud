"use client"

import { useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/components/dashboard/stat-card"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Activity, CheckCircle2, AlertTriangle, Clock, RefreshCw } from "lucide-react"

export default function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState("7d")

  const requestVolumeData = [
    { name: "Mon", successful: 14200, failed: 210 },
    { name: "Tue", successful: 18500, failed: 280 },
    { name: "Wed", successful: 22100, failed: 190 },
    { name: "Thu", successful: 25400, failed: 340 },
    { name: "Fri", successful: 28900, failed: 260 },
    { name: "Sat", successful: 12400, failed: 110 },
    { name: "Sun", successful: 9800, failed: 80 },
  ]

  const endpointDistribution = [
    { name: "Generate IRN", value: 48 },
    { name: "Get GSTIN Details", value: 24 },
    { name: "Generate EWB", value: 16 },
    { name: "Cancel IRN", value: 7 },
    { name: "Other (Auth / Health)", value: 5 },
  ]

  const COLORS = ["#2563eb", "#3b82f6", "#60a5fa", "#f59e0b", "#94a3b8"]

  const gstinUsage = [
    { gstin: "27AABCU9603R1ZM", requests: 74200 },
    { gstin: "29AAFCD5862R1ZR", requests: 48500 },
    { gstin: "07AAACR1234A1Z1", requests: 21400 },
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "Reports & Analytics", href: "/reports" }, { label: "API Usage Analytics" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">API Usage & Performance Analytics</h1>
            <p className="text-sm text-slate-500 mt-1">
              Deep telemetry inspection across transaction throughput, gateway latency, and error codes.
            </p>
          </div>

          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold">
            {["24h", "7d", "30d", "90d"].map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1.5 rounded-md transition-all ${
                  timeframe === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard title="Total Calls" value="131.3K" change={12.4} subtitle="In selected timeframe" icon={<Activity className="w-5 h-5 text-blue-600" />} />
          <StatCard title="Success Rate" value="98.9%" change={0.4} subtitle="SLA target: 99.0%" icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} />
          <StatCard title="Avg Latency" value="38 ms" change={-6.2} subtitle="Upstream NIC proxy" icon={<Clock className="w-5 h-5 text-purple-600" />} />
          <StatCard title="Failed Invocations" value="1,470" change={-14.8} subtitle="1.1% exception rate" icon={<AlertTriangle className="w-5 h-5 text-amber-600" />} />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1">Throughput Volume (Successful vs Errors)</h3>
            <p className="text-xs text-slate-500 mb-6">Daily distribution of API calls handled by the proxy.</p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={requestVolumeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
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
                  <Legend />
                  <Area type="monotone" dataKey="successful" name="Success (200)" stroke="#2563eb" fill="#dbeafe" strokeWidth={2} />
                  <Area type="monotone" dataKey="failed" name="Failed (4xx/5xx)" stroke="#ef4444" fill="#fee2e2" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1">Endpoint Share</h3>
            <p className="text-xs text-slate-500 mb-4">Traffic proportion by API module.</p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={endpointDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={75}>
                    {endpointDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1 pt-2 text-[11px] text-slate-600">
              {endpointDistribution.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                    {item.name}
                  </span>
                  <span className="font-bold text-slate-800">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* GSTIN Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-1">Consumption by Registered GSTIN Entity</h3>
          <p className="text-xs text-slate-500 mb-4">API quotas and invocation volume per taxpayer identity.</p>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gstinUsage} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis type="category" dataKey="gstin" stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip />
                <Bar dataKey="requests" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
