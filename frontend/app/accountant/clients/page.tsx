"use client"
import { useState, useMemo } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Modal } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { MOCK_CLIENTS, AccountantClient } from "@/lib/mock/accountant"
import { formatCurrency, getInitials } from "@/lib/utils"
import {
  Plus, Search, Users, ArrowRight, Clock, AlertTriangle, CheckCircle, XCircle,
  CreditCard, UserCheck, Building2,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

const filingCfg = {
  filed:    { label: "Filed",     variant: "success" as const, icon: CheckCircle, color: "text-green-500" },
  pending:  { label: "Pending",   variant: "warning" as const, icon: Clock,      color: "text-amber-500" },
  overdue:  { label: "Overdue",   variant: "error"   as const, icon: AlertTriangle, color: "text-red-500" },
}

export default function ClientsPage() {
  const router = useRouter()
  const { setActiveClient } = useWorkspaceStore()
  const { success } = useToast()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [billingFilter, setBillingFilter] = useState("")

  const filtered = useMemo(() => {
    return MOCK_CLIENTS.filter((c) => {
      if (statusFilter && c.delegationStatus !== statusFilter) return false
      if (billingFilter && c.billingModel !== billingFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return c.clientName.toLowerCase().includes(q) ||
          c.clientGstin.toLowerCase().includes(q) ||
          c.contactEmail.toLowerCase().includes(q)
      }
      return true
    })
  }, [search, statusFilter, billingFilter])

  const activeCount = MOCK_CLIENTS.filter((c) => c.delegationStatus === "active").length
  const pendingCount = MOCK_CLIENTS.filter((c) => c.delegationStatus === "pending").length
  const overdueCount = MOCK_CLIENTS.filter((c) => c.filingStatus.gstr1 === "overdue" || c.filingStatus.gstr3b === "overdue").length

  const handleWorkOn = (client: AccountantClient) => {
    setActiveClient(client.id, client.clientName, client.clientGstin)
    router.push(`/accountant/clients/${client.id}`)
  }

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "All Clients" }]}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Clients</h1>
          <p className="text-sm text-gray-500 mt-0.5">{MOCK_CLIENTS.length} clients · {activeCount} active · {pendingCount} pending</p>
        </div>
        <Button asChild size="sm">
          <Link href="/accountant/clients/add">
            <Plus className="w-4 h-4" />Add Client
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Clients", value: MOCK_CLIENTS.length, color: "text-gray-900", icon: Users, iconColor: "text-blue-600" },
          { label: "Active", value: activeCount, color: "text-green-600", icon: UserCheck, iconColor: "text-green-600" },
          { label: "Pending Setup", value: pendingCount, color: "text-amber-600", icon: Clock, iconColor: "text-amber-600" },
          { label: "Filing Overdue", value: overdueCount, color: "text-red-600", icon: AlertTriangle, iconColor: "text-red-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-500">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.iconColor}`} />
            </div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search name, GSTIN, email…" value={search}
              onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "", label: "All Statuses" },
              { value: "active", label: "Active" },
              { value: "pending", label: "Pending" },
              { value: "revoked", label: "Revoked" },
            ]} />
          <Select value={billingFilter} onChange={(e) => setBillingFilter(e.target.value)}
            options={[
              { value: "", label: "All Billing Models" },
              { value: "accountant_pays", label: "Accountant Pays" },
              { value: "client_pays", label: "Client Pays" },
            ]} />
        </div>
      </div>

      {/* Client table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {["Client", "GSTINs", "Invoices/Mo", "Total Value", "Billing", "GSTR-1", "GSTR-3B", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((client) => {
              const g1 = filingCfg[client.filingStatus.gstr1]
              const g3b = filingCfg[client.filingStatus.gstr3b]
              return (
                <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-blue-600">{getInitials(client.clientName)}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{client.clientName}</p>
                        <p className="text-xs font-mono text-gray-400">{client.clientGstin}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-700">{client.gstinCount}</td>
                  <td className="px-4 py-3.5 text-gray-700">{client.invoicesThisMonth}</td>
                  <td className="px-4 py-3.5 font-medium text-gray-900">{formatCurrency(client.totalInvoiceValue)}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={client.billingModel === "accountant_pays" ? "info" : "purple"}>
                      {client.billingModel === "accountant_pays" ? "Firm Pays" : "Client Pays"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <g1.icon className={`w-3.5 h-3.5 ${g1.color}`} />
                      <span className="text-xs text-gray-600">{g1.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <g3b.icon className={`w-3.5 h-3.5 ${g3b.color}`} />
                      <span className="text-xs text-gray-600">{g3b.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={client.delegationStatus === "active" ? "success" : "warning"} dot>
                      {client.delegationStatus === "active" ? "Active" : "Pending"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <Button size="xs" variant="ghost" onClick={() => handleWorkOn(client)}>
                        Work on <ArrowRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AccountantLayout>
  )
}
