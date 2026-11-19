"use client"
import { useParams, useRouter } from "next/navigation"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ConfirmDialog } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { MOCK_TENANTS } from "@/lib/mock/admin"
import { formatCurrency, getInitials } from "@/lib/utils"
import {
  Building2, Ban, RotateCcw, User, CreditCard, Activity,
  CheckCircle, AlertTriangle, Eye,
} from "lucide-react"
import { useState } from "react"
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"

const usageData = [
  { date: "Jan 9", calls: 145 }, { date: "Jan 10", calls: 182 },
  { date: "Jan 11", calls: 138 }, { date: "Jan 12", calls: 201 },
  { date: "Jan 13", calls: 178 }, { date: "Jan 14", calls: 215 },
  { date: "Jan 15", calls: 188 },
]

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { success } = useToast()
  const [suspendOpen, setSuspendOpen] = useState(false)
  const [suspendLoading, setSuspendLoading] = useState(false)

  const tenant = MOCK_TENANTS.find((t) => t.id === id)

  if (!tenant) {
    return (<AdminLayout><div className="text-center py-16"><p className="text-gray-500">Tenant not found.</p><Button variant="outline" size="sm" className="mt-4" onClick={() => router.push("/admin/tenants")}>Back</Button></div></AdminLayout>)
  }

  const irnPct = Math.round((tenant.irnUsed / (tenant.irnLimit === 999999 ? tenant.irnUsed + 1 : tenant.irnLimit)) * 100)

  const handleSuspend = async () => {
    setSuspendLoading(true); await new Promise((r) => setTimeout(r, 800))
    setSuspendLoading(false); setSuspendOpen(false)
    success("Tenant Suspended", `${tenant.orgName} suspended. (Simulated)`)
  }

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Tenants", href: "/admin/tenants" }, { label: tenant.orgName }]}>
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center shrink-0">
            <Building2 className="w-7 h-7 text-gray-500" />
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-gray-900">{tenant.orgName}</h1>
              <Badge variant="navy">{tenant.plan}</Badge>
              <Badge variant={tenant.status === "active" ? "success" : tenant.status === "suspended" ? "error" : "warning"} dot>{tenant.status}</Badge>
              {tenant.whiteLabel && <Badge variant="purple">White-label</Badge>}
            </div>
            <p className="text-sm text-gray-500 mt-0.5">Tenant ID: {tenant.id} · Joined {tenant.joinedAt}</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          {tenant.status === "active" ? (
            <Button variant="danger" size="sm" onClick={() => setSuspendOpen(true)}><Ban className="w-4 h-4" />Suspend</Button>
          ) : (
            <Button variant="success" size="sm" onClick={() => success("Reactivated", `${tenant.orgName} reactivated. (Simulated)`)}><RotateCcw className="w-4 h-4" />Reactivate</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-6">
        {[
          { label: "MRR", value: tenant.mrr > 0 ? formatCurrency(tenant.mrr) : "—" },
          { label: "GSTINs", value: tenant.gstinCount },
          { label: "IRNs Used", value: `${tenant.irnUsed.toLocaleString("en-IN")}` },
          { label: "API Calls/mo", value: tenant.apiCallsThisMonth.toLocaleString("en-IN") },
          { label: "Seats", value: `${tenant.seatCount}/${tenant.seatLimit === 999 ? "∞" : tenant.seatLimit}` },
          { label: "Last Active", value: tenant.lastActive },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-3">
            <p className="text-xs text-gray-400">{s.label}</p>
            <p className="text-sm font-bold text-gray-900 mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList variant="underline">
          <TabsTrigger value="overview" variant="underline">Overview</TabsTrigger>
          <TabsTrigger value="usage" variant="underline">Usage</TabsTrigger>
          <TabsTrigger value="billing" variant="underline">Billing</TabsTrigger>
          <TabsTrigger value="actions" variant="underline">Admin Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">Contact Information</h3>
              {[
                ["Contact Name", tenant.contactName], ["Email", tenant.contactEmail], ["Mobile", tenant.contactMobile],
                ["Billing Email", tenant.billingEmail], ["State", tenant.state],
              ].map(([k, v]) => (
                <div key={k as string} className="flex gap-2 text-sm"><span className="text-gray-400 w-28 shrink-0">{k}</span><span className="font-medium text-gray-900">{v}</span></div>
              ))}
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">Subscription</h3>
              {[
                ["Plan", tenant.plan], ["Account Type", tenant.accountType], ["MRR", tenant.mrr > 0 ? formatCurrency(tenant.mrr) : "Free"],
                ["White-label", tenant.whiteLabel ? "Yes" : "No"], ["Partner", tenant.partnerId ?? "—"],
              ].map(([k, v]) => (
                <div key={k as string} className="flex gap-2 text-sm"><span className="text-gray-400 w-28 shrink-0">{k}</span><span className="font-medium text-gray-900">{String(v)}</span></div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="mt-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">API Call Volume — Last 7 Days</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={usageData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <defs><linearGradient id="gU" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} /><stop offset="95%" stopColor="#2563EB" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="calls" stroke="#2563EB" fill="url(#gU)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 mt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quota Usage</h3>
            <div className="space-y-3">
              <div><div className="flex justify-between text-sm mb-1"><span className="text-gray-600">IRN Quota</span><span className="font-medium">{tenant.irnUsed.toLocaleString("en-IN")} / {tenant.irnLimit === 999999 ? "Unlimited" : tenant.irnLimit.toLocaleString("en-IN")}</span></div>
                <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.min(irnPct, 100)}%` }} /></div>
              </div>
              <div><div className="flex justify-between text-sm mb-1"><span className="text-gray-600">Seats</span><span className="font-medium">{tenant.seatCount} / {tenant.seatLimit === 999 ? "Unlimited" : tenant.seatLimit}</span></div>
                <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.round((tenant.seatCount / tenant.seatLimit) * 100)}%` }} /></div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="billing" className="mt-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Billing History</h3>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b"><tr>{["Invoice", "Date", "Plan", "Amount", "Status"].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-gray-50">
                {[{ id: "INV-2024-001", date: "2024-01-01", plan: tenant.plan, amount: tenant.mrr, status: "paid" }, { id: "INV-2023-012", date: "2023-12-01", plan: tenant.plan, amount: tenant.mrr, status: "paid" }].map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50"><td className="px-4 py-3 font-mono text-xs">{inv.id}</td><td className="px-4 py-3 text-gray-500">{inv.date}</td><td className="px-4 py-3">{inv.plan}</td><td className="px-4 py-3 font-semibold">{formatCurrency(inv.amount)}</td><td className="px-4 py-3"><Badge variant="success" dot>Paid</Badge></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="actions" className="mt-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">Admin Actions</h3>
            <p className="text-xs text-gray-400">All actions are simulated for demo. No real operations are performed.</p>
            <div className="space-y-2">
              {[
                { label: "Change Plan", desc: "Upgrade or downgrade this tenant's subscription", btn: "Change", variant: "outline" as const },
                { label: "Manual Credit", desc: "Apply a billing credit or adjustment", btn: "Apply Credit", variant: "outline" as const },
                { label: "Impersonate (Support)", desc: "Log in as this tenant for support purposes", btn: "Impersonate", variant: "outline" as const },
                { label: "Suspend Tenant", desc: "Block all API access and invoice generation", btn: "Suspend", variant: "danger" as const },
              ].map((a) => (
                <div key={a.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div><p className="text-sm font-medium text-gray-900">{a.label}</p><p className="text-xs text-gray-500">{a.desc}</p></div>
                  <Button size="sm" variant={a.variant} onClick={a.label === "Suspend Tenant" ? () => setSuspendOpen(true) : () => success("Action Simulated", `${a.label} — simulated for demo.`)}>{a.btn}</Button>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog open={suspendOpen} onClose={() => setSuspendOpen(false)} onConfirm={handleSuspend}
        title="Suspend Tenant" message={`Suspend ${tenant.orgName}? All API access and billing will be blocked immediately.`}
        confirmLabel="Suspend" variant="danger" loading={suspendLoading} />
    </AdminLayout>
  )
}
