"use client"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StatCard } from "@/components/data-display/stat-card"
import { useToast } from "@/components/ui/toast"
import { MOCK_PLANS, MOCK_TENANTS } from "@/lib/mock/admin"
import { formatCurrency } from "@/lib/utils"
import { Zap, Download, TrendingUp, CreditCard } from "lucide-react"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from "recharts"

const PIE_COLORS = ["#94A3B8", "#60A5FA", "#2563EB", "#1E3A5F"]

export default function SubscriptionsPage() {
  const { success } = useToast()
  const totalMRR = MOCK_TENANTS.reduce((s, t) => s + t.mrr, 0)
  const activeSubs = MOCK_TENANTS.filter((t) => t.mrr > 0).length
  const trialSubs = MOCK_TENANTS.filter((t) => t.status === "trial").length

  const planDistribution = MOCK_PLANS.map((p) => ({
    name: p.name, value: MOCK_TENANTS.filter((t) => t.plan === p.id).length,
  }))

  const revenueByPlan = MOCK_PLANS.map((p) => ({ plan: p.name, mrr: p.mrr }))

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Subscriptions" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions &amp; Billing</h1>
          <p className="text-sm text-gray-500 mt-0.5">Plan management and revenue analytics</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => success("Exported", "Revenue report downloaded.")}>
          <Download className="w-4 h-4" />Export Revenue
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard title="MRR" value={formatCurrency(totalMRR)} icon={TrendingUp} iconColor="green" trend={{ value: 8.3 }} />
        <StatCard title="Active Subscriptions" value={activeSubs} icon={CreditCard} iconColor="blue" />
        <StatCard title="Trial Accounts" value={trialSubs} icon={Zap} iconColor="amber" />
        <StatCard title="ARR Projection" value={formatCurrency(totalMRR * 12)} icon={TrendingUp} iconColor="navy" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Revenue by Plan</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueByPlan} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="plan" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="mrr" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Tenant Distribution</h3>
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
                  <span className="text-xs text-gray-700">{p.name} ({p.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Plan Configuration</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {["Plan", "Price", "GSTINs", "IRNs/mo", "Seats", "Tenants", "MRR", "Features"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {MOCK_PLANS.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5 font-medium"><Badge variant="navy">{p.name}</Badge></td>
                <td className="px-4 py-3.5">{p.price > 0 ? formatCurrency(p.price) : "Custom"}</td>
                <td className="px-4 py-3.5">{p.gstins === 999999 ? "\u221E" : p.gstins}</td>
                <td className="px-4 py-3.5">{p.irns === 999999 ? "\u221E" : p.irns.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3.5">{p.seats === 999 ? "\u221E" : p.seats}</td>
                <td className="px-4 py-3.5 text-center">{p.tenants}</td>
                <td className="px-4 py-3.5 font-semibold">{formatCurrency(p.mrr)}</td>
                <td className="px-4 py-3.5 text-xs text-gray-500 max-w-xs truncate">{p.features.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
