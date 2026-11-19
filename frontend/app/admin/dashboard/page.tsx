"use client"
import { AdminLayout } from "@/components/layout/admin/layout"
import { StatCard } from "@/components/data-display/stat-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Building2, Users, TrendingUp, Activity, FileCheck, Server, CheckCircle, AlertTriangle, XCircle, ArrowRight } from "lucide-react"
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from "recharts"
import Link from "next/link"

const tenantGrowthData = [
  { date: "Dec 17", tenants: 1180 }, { date: "Dec 21", tenants: 1198 },
  { date: "Dec 25", tenants: 1210 }, { date: "Dec 29", tenants: 1218 },
  { date: "Jan 2", tenants: 1225 }, { date: "Jan 6", tenants: 1234 },
  { date: "Jan 10", tenants: 1240 }, { date: "Jan 14", tenants: 1247 },
]

const planDistribution = [
  { name: "Free (42%)", value: 42 }, { name: "Starter (31%)", value: 31 },
  { name: "Growth (20%)", value: 20 }, { name: "Enterprise (7%)", value: 7 },
]
const PIE_COLORS = ["#94A3B8", "#60A5FA", "#2563EB", "#1E3A5F"]

const pendingApps = [
  { company: "TechSoft Solutions Pvt Ltd", type: "Developer", submitted: "12 Jan", calls: 1247, days: 3 },
  { company: "Sunrise ERP Systems", type: "Developer", submitted: "13 Jan", calls: 892, days: 2 },
  { company: "Metro Accounting Ltd", type: "Accountant", submitted: "14 Jan", calls: 456, days: 1 },
]

const recentSignups = [
  { org: "Veritas Technologies", type: "Developer", plan: "Growth", state: "Karnataka", joined: "15 Jan", status: "active" },
  { org: "Sharma & Associates", type: "Accountant", plan: "Starter", state: "Maharashtra", joined: "14 Jan", status: "active" },
  { org: "Nexus Trading Co", type: "Business", plan: "Free", state: "Delhi", joined: "14 Jan", status: "pending" },
]

const services = [
  { name: "Auth API", uptime: "99.99%", status: "operational" },
  { name: "IRN API", uptime: "99.95%", status: "operational" },
  { name: "GSTIN API", uptime: "99.87%", status: "operational" },
  { name: "E-Way API", uptime: "97.12%", status: "degraded" },
  { name: "Database", uptime: "100%", status: "operational" },
  { name: "Job Queue", uptime: "99.99%", status: "operational" },
]

export default function AdminDashboardPage() {
  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard" }]}>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Platform Overview</h1>
        <p className="text-gray-500 text-sm mt-0.5">IAPFSAI GST Cloud · Platform Administration Console</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <StatCard title="Total Tenants" value="1,247" icon={Building2} iconColor="navy" trend={{ value: 1.9, label: "this week" }} />
        <StatCard title="Active Today" value="342" subtitle="27.4% of tenants" icon={Users} iconColor="blue" />
        <StatCard title="MRR" value="₹12.4L" icon={TrendingUp} iconColor="green" trend={{ value: 8.3, label: "vs last month" }} />
        <StatCard title="API Calls Today" value="48,291" icon={Activity} iconColor="purple" />
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-2">Pending Apps</p>
          <p className="text-2xl font-bold text-amber-900">7</p>
          <Link href="/admin/production-applications" className="text-xs text-amber-700 font-medium hover:text-amber-900 flex items-center gap-1 mt-1">
            Review now <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <StatCard title="Uptime" value="99.9%" subtitle="Last 30 days" iconColor="green" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        {/* Tenant growth */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Tenant Growth — Last 30 Days</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={tenantGrowthData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} domain={[1150, 1280]} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Line type="monotone" dataKey="tenants" stroke="#2563EB" strokeWidth={2.5} dot={false} name="Tenants" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Plan distribution */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Plan Distribution</h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={planDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                  {planDistribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {planDistribution.map((p, i) => (
                <div key={p.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: PIE_COLORS[i] }} />
                  <span className="text-xs text-gray-700">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pending production apps */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900">Pending Production Applications</h2>
            <Badge variant="error">7</Badge>
          </div>
          <Link href="/admin/production-applications" className="text-sm text-blue-600 font-medium flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {["Company", "Type", "Submitted", "Test Calls", "Waiting", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {pendingApps.map((app, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 text-sm font-medium text-gray-900">{app.company}</td>
                <td className="px-4 py-3.5">
                  <Badge variant="info">{app.type}</Badge>
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-500">{app.submitted}</td>
                <td className="px-4 py-3.5 text-sm font-medium text-gray-700">{app.calls.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">{app.days}d</td>
                <td className="px-4 py-3.5">
                  <div className="flex gap-2">
                    <Button size="xs" variant="success">Approve</Button>
                    <Button size="xs" variant="outline">Review</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent signups */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Signups</h2>
          <div className="space-y-3">
            {recentSignups.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-gray-500">{s.org[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{s.org}</p>
                  <p className="text-xs text-gray-500">{s.type} · {s.state} · {s.joined}</p>
                </div>
                <Badge variant={s.status === "active" ? "success" : "warning"}>{s.plan}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* System health */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">System Health</h2>
            <Link href="/admin/system" className="text-sm text-blue-600 font-medium">View details</Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {services.map((s) => (
              <div key={s.name} className={`flex items-center justify-between p-3 rounded-lg ${s.status === "degraded" ? "bg-amber-50 border border-amber-200" : "bg-gray-50"}`}>
                <div>
                  <p className="text-xs font-semibold text-gray-900">{s.name}</p>
                  <p className="text-xs text-gray-400">{s.uptime}</p>
                </div>
                {s.status === "operational" ? (
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
