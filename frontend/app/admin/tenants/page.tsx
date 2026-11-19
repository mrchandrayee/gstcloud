"use client"
import { useState, useMemo } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ConfirmDialog } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { MOCK_TENANTS, Tenant } from "@/lib/mock/admin"
import { formatCurrency, getInitials } from "@/lib/utils"
import { Search, Download, Eye, Ban, RotateCcw } from "lucide-react"
import Link from "next/link"

const typeCfg: Record<string, { label: string; variant: "info" | "success" | "warning" | "purple" | "navy" }> = {
  business: { label: "Business", variant: "info" },
  accountant: { label: "Accountant", variant: "success" },
  developer: { label: "Developer", variant: "warning" },
  partner: { label: "Partner", variant: "purple" },
}

const statusCfg: Record<string, { label: string; variant: "success" | "error" | "warning" }> = {
  active: { label: "Active", variant: "success" },
  suspended: { label: "Suspended", variant: "error" },
  trial: { label: "Trial", variant: "warning" },
}

export default function AdminTenantsPage() {
  const { success } = useToast()
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [suspendTarget, setSuspendTarget] = useState<Tenant | null>(null)
  const [suspendLoading, setSuspendLoading] = useState(false)

  const filtered = useMemo(() => {
    return MOCK_TENANTS.filter((t) => {
      if (typeFilter && t.accountType !== typeFilter) return false
      if (statusFilter && t.status !== statusFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return t.orgName.toLowerCase().includes(q) || t.id.includes(q) ||
          t.contactEmail.toLowerCase().includes(q)
      }
      return true
    })
  }, [search, typeFilter, statusFilter])

  const handleSuspend = async () => {
    setSuspendLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setSuspendLoading(false); setSuspendTarget(null)
    success("Tenant Suspended", `${suspendTarget?.orgName} has been suspended. (Simulated)`)
  }

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "All Tenants" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Tenants</h1>
          <p className="text-sm text-gray-500 mt-0.5">{MOCK_TENANTS.length} tenants on the platform</p>
        </div>
        <Button variant="outline" size="sm"><Download className="w-4 h-4" />Export</Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {[
          { label: "Total", value: MOCK_TENANTS.length, color: "text-gray-900" },
          { label: "Business", value: MOCK_TENANTS.filter((t) => t.accountType === "business").length, color: "text-blue-600" },
          { label: "Accountant", value: MOCK_TENANTS.filter((t) => t.accountType === "accountant").length, color: "text-green-600" },
          { label: "Developer", value: MOCK_TENANTS.filter((t) => t.accountType === "developer").length, color: "text-amber-600" },
          { label: "Suspended", value: MOCK_TENANTS.filter((t) => t.status === "suspended").length, color: "text-red-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search name, ID, email…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
            options={[{ value: "", label: "All Types" }, { value: "business", label: "Business" }, { value: "accountant", label: "Accountant" }, { value: "developer", label: "Developer" }, { value: "partner", label: "Partner" }]} />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[{ value: "", label: "All Statuses" }, { value: "active", label: "Active" }, { value: "suspended", label: "Suspended" }, { value: "trial", label: "Trial" }]} />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>{["Tenant", "Type", "Plan", "MRR", "GSTINs", "API Calls/mo", "Status", "Joined", ""].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((t) => {
              const tc = typeCfg[t.accountType]; const sc = statusCfg[t.status]
              return (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-gray-500">{getInitials(t.orgName)}</span>
                      </div>
                      <div>
                        <Link href={`/admin/tenants/${t.id}`} className="font-medium text-gray-900 hover:text-blue-600">{t.orgName}</Link>
                        {t.whiteLabel && <Badge variant="purple" className="ml-1 text-xs">White-label</Badge>}
                        <p className="text-xs text-gray-400">{t.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><Badge variant={tc.variant}>{tc.label}</Badge></td>
                  <td className="px-4 py-3.5"><Badge variant="navy">{t.plan}</Badge></td>
                  <td className="px-4 py-3.5 font-semibold">{t.mrr > 0 ? formatCurrency(t.mrr) : "—"}</td>
                  <td className="px-4 py-3.5 text-gray-700">{t.gstinCount}</td>
                  <td className="px-4 py-3.5 text-gray-700">{t.apiCallsThisMonth.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3.5"><Badge variant={sc.variant} dot>{sc.label}</Badge></td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">{t.joinedAt}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <Link href={`/admin/tenants/${t.id}`}><Button size="xs" variant="ghost"><Eye className="w-3.5 h-3.5" /></Button></Link>
                      {t.status === "active" ? (
                        <Button size="xs" variant="ghost" className="text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => setSuspendTarget(t)}>
                          <Ban className="w-3.5 h-3.5" />
                        </Button>
                      ) : (
                        <Button size="xs" variant="ghost" className="text-green-400 hover:text-green-600 hover:bg-green-50" onClick={() => success("Tenant Reactivated", `${t.orgName} reactivated. (Simulated)`)}>
                          <RotateCcw className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog open={!!suspendTarget} onClose={() => setSuspendTarget(null)} onConfirm={handleSuspend}
        title="Suspend Tenant" message={`Suspend ${suspendTarget?.orgName}? All API access and invoice generation will be blocked immediately.`}
        confirmLabel="Suspend" variant="danger" loading={suspendLoading} />
    </AdminLayout>
  )
}
