"use client"
import { useState, useMemo } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { MOCK_FILINGS, FilingDeadline } from "@/lib/mock/accountant"
import { CheckCircle, Clock, AlertTriangle, Calendar, FileCheck } from "lucide-react"

const statusCfg = {
  filed:   { label: "Filed",   variant: "success" as const, icon: CheckCircle,   color: "text-green-500", bg: "bg-green-50" },
  pending: { label: "Pending", variant: "warning" as const, icon: Clock,         color: "text-amber-500", bg: "bg-amber-50" },
  overdue: { label: "Overdue", variant: "error"   as const, icon: AlertTriangle, color: "text-red-500",   bg: "bg-red-50" },
}

export default function FilingsPage() {
  const { clearActiveClient } = useWorkspaceStore()
  const [statusFilter, setStatusFilter] = useState("")
  const [clientFilter, setClientFilter] = useState("")

  const filtered = useMemo(() => {
    return MOCK_FILINGS.filter((f) => {
      if (statusFilter && f.status !== statusFilter) return false
      if (clientFilter && f.clientId !== clientFilter) return false
      return true
    })
  }, [statusFilter, clientFilter])

  const overdue = MOCK_FILINGS.filter((f) => f.status === "overdue")
  const pending = MOCK_FILINGS.filter((f) => f.status === "pending")
  const filed = MOCK_FILINGS.filter((f) => f.status === "filed")

  const uniqueClients = Array.from(new Set(MOCK_FILINGS.map((f) => f.clientId)))

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "Filing Calendar" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Filing Calendar</h1>
          <p className="text-sm text-gray-500 mt-0.5">GST filing deadlines across all clients</p>
        </div>
        <Button variant="outline" size="sm"><Calendar className="w-4 h-4" />Monthly View</Button>
      </div>

      <Alert variant="warning" className="mb-5">
        <strong>Demo data:</strong> These filing deadlines are simulated for demonstration. Always refer to the official GST portal for actual due dates. This is not tax advice.
      </Alert>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Overdue", value: overdue.length, color: "text-red-600", bg: "bg-red-50", icon: AlertTriangle },
          { label: "Pending", value: pending.length, color: "text-amber-600", bg: "bg-amber-50", icon: Clock },
          { label: "Filed", value: filed.length, color: "text-green-600", bg: "bg-green-50", icon: CheckCircle },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} border border-gray-200 rounded-xl p-4 text-center`}>
            <s.icon className={`w-5 h-5 ${s.color} mx-auto mb-2`} />
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-600 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "", label: "All Statuses" },
              { value: "overdue", label: "Overdue" },
              { value: "pending", label: "Pending" },
              { value: "filed", label: "Filed" },
            ]} />
          <Select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}
            options={[
              { value: "", label: "All Clients" },
              ...uniqueClients.map((cid) => {
                const f = MOCK_FILINGS.find((x) => x.clientId === cid)
                return { value: cid, label: f?.clientName ?? cid }
              }),
            ]} />
        </div>
      </div>

      {/* Deadlines list */}
      <div className="space-y-2">
        {filtered.map((filing) => {
          const cfg = statusCfg[filing.status]
          return (
            <div key={filing.id} className={`flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl ${filing.status === "overdue" ? "border-l-4 border-l-red-500" : ""}`}>
              <div className={`w-10 h-10 ${cfg.bg} rounded-xl flex items-center justify-center shrink-0`}>
                <cfg.icon className={`w-5 h-5 ${cfg.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-gray-900">{filing.filingType}</p>
                  {filing.priority === "high" && <Badge variant="error">High Priority</Badge>}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{filing.clientName} · {filing.clientGstin}</p>
                {filing.notes && <p className="text-xs text-gray-400 mt-0.5">{filing.notes}</p>}
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-medium text-gray-900">Due {filing.dueDate}</p>
                <Badge variant={cfg.variant} dot className="mt-1">{cfg.label}</Badge>
              </div>
            </div>
          )
        })}
      </div>
    </AccountantLayout>
  )
}
