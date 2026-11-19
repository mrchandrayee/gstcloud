"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { StatCard } from "@/components/dashboard/stat-card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { useAppStore } from "@/lib/store"
import { mockDashboardStats, mockGstins, mockInvoices, mockApiLogs } from "@/lib/mock-data"
import {
  FileText,
  Building2,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Truck,
  Plus,
  Code,
  Download,
  RefreshCw,
  ExternalLink,
  ArrowUpRight,
  ShieldCheck,
  Server,
  Zap,
} from "lucide-react"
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
} from "recharts"

export default function DashboardPage() {
  const { environment, setEnvironment, user } = useAppStore()
  const [timeRange, setTimeRange] = useState("7d")
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = () => {
    setRefreshing(true)
    setTimeout(() => setRefreshing(false), 600)
  }

  // Chart data
  const apiTrafficData = [
    { day: "Mon", success: 4200, failed: 85 },
    { day: "Tue", success: 6100, failed: 120 },
    { day: "Wed", success: 7800, failed: 95 },
    { day: "Thu", success: 8900, failed: 140 },
    { day: "Fri", success: 11200, failed: 110 },
    { day: "Sat", success: 5400, failed: 45 },
    { day: "Sun", success: 3800, failed: 30 },
  ]

  const endpointUsageData = [
    { endpoint: "Generate IRN", calls: 14200 },
    { endpoint: "Get GSTIN", calls: 8900 },
    { endpoint: "Cancel IRN", calls: 1250 },
    { endpoint: "Gen E-Way Bill", calls: 6400 },
    { endpoint: "Auth Token", calls: 18500 },
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Environment Alert Banner */}
        <div
          className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            environment === "sandbox"
              ? "bg-amber-50/80 border-amber-200 text-amber-900"
              : "bg-emerald-50/80 border-emerald-200 text-emerald-900"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full ${
                environment === "sandbox" ? "bg-amber-500 animate-pulse" : "bg-emerald-600"
              }`}
            />
            <div>
              <p className="font-semibold text-sm">
                Current Active Mode:{" "}
                <span className="uppercase tracking-wider font-bold">
                  {environment === "sandbox" ? "SANDBOX ENVIRONMENT" : "LIVE PRODUCTION ENVIRONMENT"}
                </span>
              </p>
              <p className="text-xs opacity-80">
                {environment === "sandbox"
                  ? "Test simulation active. Payloads will hit mock GSTN & NIC IRP endpoints without filing legal liability."
                  : "Live transactions active. Invoices generated here will be filed directly with Government NIC/IRP portals."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setEnvironment(environment === "sandbox" ? "production" : "sandbox")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                environment === "sandbox"
                  ? "bg-amber-600 text-white border-amber-700 hover:bg-amber-700"
                  : "bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700"
              }`}
            >
              Switch to {environment === "sandbox" ? "Production" : "Sandbox"}
            </button>
          </div>
        </div>

        {/* Header with Welcome and Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Good morning, {user?.name?.split(" ")[0] || "Chandrayee"} 👋
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Here is your real-time GST API connectivity, IRN issuance, and e-way bill operational status.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-medium">
              {["24h", "7d", "30d", "90d"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeRange(t)}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    timeRange === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>

            <Link href="/invoices/create">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 text-xs font-semibold">
                <Plus className="w-4 h-4" /> Generate IRN
              </Button>
            </Link>
          </div>
        </div>

        {/* 6 Key Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Total GSTINs"
            value="12"
            change={8.5}
            changeType="positive"
            icon={<Building2 className="w-5 h-5 text-blue-600" />}
            subtitle="10 active · 2 pending"
          />
          <StatCard
            title="IRNs Generated"
            value="24,850"
            change={14.2}
            changeType="positive"
            icon={<FileText className="w-5 h-5 text-emerald-600" />}
            subtitle="1,420 today"
          />
          <StatCard
            title="API Requests"
            value="182.4K"
            change={5.8}
            changeType="positive"
            icon={<Activity className="w-5 h-5 text-indigo-600" />}
            subtitle="Avg 42ms response"
          />
          <StatCard
            title="Success Rate"
            value="99.4%"
            change={0.2}
            changeType="positive"
            icon={<CheckCircle2 className="w-5 h-5 text-teal-600" />}
            subtitle="SLA Target 99.0%"
          />
          <StatCard
            title="Failed Requests"
            value="142"
            change={-12.4}
            changeType="positive"
            icon={<AlertTriangle className="w-5 h-5 text-amber-600" />}
            subtitle="0.6% error rate"
          />
          <StatCard
            title="E-Way Bills"
            value="6,420"
            change={18.0}
            changeType="positive"
            icon={<Truck className="w-5 h-5 text-sky-600" />}
            subtitle="380 today"
          />
        </div>

        {/* Quick Actions Row */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-semibold text-slate-800 uppercase tracking-wider">Quick Actions:</span>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <Link href="/invoices/create">
              <Button variant="outline" size="sm" className="text-xs font-medium">
                <Plus className="w-3.5 h-3.5 mr-1 text-blue-600" /> New E-Invoice
              </Button>
            </Link>
            <Link href="/gstins/add">
              <Button variant="outline" size="sm" className="text-xs font-medium">
                <Building2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Onboard GSTIN
              </Button>
            </Link>
            <Link href="/api-explorer">
              <Button variant="outline" size="sm" className="text-xs font-medium">
                <Code className="w-3.5 h-3.5 mr-1 text-purple-600" /> API Playground
              </Button>
            </Link>
            <Link href="/sandbox/credentials">
              <Button variant="outline" size="sm" className="text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5 mr-1 text-indigo-600" /> View Credentials
              </Button>
            </Link>
            <Link href="/irn-search">
              <Button variant="outline" size="sm" className="text-xs font-medium">
                <ArrowUpRight className="w-3.5 h-3.5 mr-1 text-slate-600" /> Search IRN
              </Button>
            </Link>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Area Chart: API Traffic Volume */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">API Traffic & Request Volume</h3>
                <p className="text-xs text-slate-500">Successful calls vs validation error responses</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">
                99.4% Uptime SLA
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={apiTrafficData}>
                  <defs>
                    <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} tickLine={false} />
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
                  <Area type="monotone" dataKey="success" name="Success Requests" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorSuccess)" />
                  <Area type="monotone" dataKey="failed" name="Failed (4xx/5xx)" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorFailed)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart: Usage by API Endpoint */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Calls by Endpoint</h3>
                <p className="text-xs text-slate-500">Distribution across GST modules</p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={endpointUsageData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                  <YAxis type="category" dataKey="endpoint" stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#fff",
                      borderRadius: "8px",
                      fontSize: "12px",
                      border: "none",
                    }}
                  />
                  <Bar dataKey="calls" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Tables Grid: Recent Activity & System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent E-Invoice & API Activity Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recent API Activity</h3>
                <p className="text-xs text-slate-500">Live stream of e-invoice generation and verification requests</p>
              </div>
              <Link href="/api-logs" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View all logs <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3">Timestamp</th>
                    <th className="pb-3">API Method / Path</th>
                    <th className="pb-3">GSTIN</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mockApiLogs.slice(0, 5).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 font-mono text-slate-500">
                        {new Date(log.timestamp).toISOString().slice(11, 19)}
                      </td>
                      <td className="py-3 font-medium text-slate-800">
                        <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 mr-1.5 text-blue-700 font-semibold">
                          {log.method}
                        </span>
                        {log.endpoint}
                      </td>
                      <td className="py-3 font-mono text-slate-600">{log.gstin}</td>
                      <td className="py-3">
                        <StatusBadge status={log.status === 200 ? "active" : "failed"} />
                      </td>
                      <td className="py-3 text-right font-mono font-medium text-slate-700">{log.responseTime}ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* System Infrastructure Health */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">System Gateway Status</h3>
                <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> All Systems Normal
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">Real-time health monitoring of upstream NIC & IRP gateways.</p>

              <div className="space-y-3">
                {[
                  { name: "Sandbox Mock IRP", status: "Operational", ping: "28ms", health: "99.9%" },
                  { name: "Live NIC Production IRP", status: "Operational", ping: "42ms", health: "99.8%" },
                  { name: "GSTN Auth Token Server", status: "Operational", ping: "35ms", health: "100%" },
                  { name: "E-Way Bill NIC Gateway", status: "Operational", ping: "64ms", health: "99.4%" },
                ].map((sys, i) => (
                  <div key={i} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-xs text-slate-800">{sys.name}</p>
                      <p className="text-[11px] text-slate-500">Latency: {sys.ping} · Uptime: {sys.health}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full border border-emerald-200">
                      {sys.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <Link href="/api-health" className="text-blue-600 font-semibold hover:underline flex items-center gap-1">
                View incident history <ExternalLink className="w-3 h-3" />
              </Link>
              <span className="text-slate-400">Updated 1m ago</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
