"use client"
import { useState, useMemo } from "react"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast"
import { MOCK_TICKETS } from "@/lib/mock/admin"
import { LifeBuoy, Eye } from "lucide-react"

const priorityCfg = {
  urgent: { label: "Urgent", variant: "error" as const },
  high: { label: "High", variant: "warning" as const },
  medium: { label: "Medium", variant: "info" as const },
  low: { label: "Low", variant: "default" as const },
}
const statusCfg = {
  open: { label: "Open", variant: "info" as const },
  in_progress: { label: "In Progress", variant: "warning" as const },
  resolved: { label: "Resolved", variant: "success" as const },
  closed: { label: "Closed", variant: "default" as const },
}

export default function AdminTicketsPage() {
  const { success } = useToast()
  const [statusFilter, setStatusFilter] = useState("")

  const filtered = useMemo(() => {
    return statusFilter ? MOCK_TICKETS.filter((t) => t.status === statusFilter) : MOCK_TICKETS
  }, [statusFilter])

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Support Tickets" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
          <p className="text-sm text-gray-500 mt-0.5">{MOCK_TICKETS.length} tickets · {MOCK_TICKETS.filter((t) => t.status === "open").length} open</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {(["open", "in_progress", "resolved", "closed"] as const).map((st) => (
          <div key={st} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{MOCK_TICKETS.filter((t) => t.status === st).length}</p>
            <p className="text-xs text-gray-500 mt-0.5">{statusCfg[st].label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48"
          options={[{ value: "", label: "All Statuses" }, { value: "open", label: "Open" }, { value: "in_progress", label: "In Progress" }, { value: "resolved", label: "Resolved" }, { value: "closed", label: "Closed" }]} />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>{["Ticket ID", "Subject", "Tenant", "Category", "Priority", "Status", "Assigned", "Created", ""].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5 font-mono text-xs">{t.ticketId}</td>
                <td className="px-4 py-3.5 font-medium text-gray-900">{t.subject}</td>
                <td className="px-4 py-3.5 text-gray-700">{t.tenantName}</td>
                <td className="px-4 py-3.5"><Badge variant="default">{t.category}</Badge></td>
                <td className="px-4 py-3.5"><Badge variant={priorityCfg[t.priority].variant}>{priorityCfg[t.priority].label}</Badge></td>
                <td className="px-4 py-3.5"><Badge variant={statusCfg[t.status].variant} dot>{statusCfg[t.status].label}</Badge></td>
                <td className="px-4 py-3.5 text-xs text-gray-500">{t.assignedTo ?? "Unassigned"}</td>
                <td className="px-4 py-3.5 text-xs text-gray-400">{t.createdAt}</td>
                <td className="px-4 py-3.5"><Button size="xs" variant="ghost" onClick={() => success("Opened", `Viewing ${t.ticketId}. (Simulated)`)}><Eye className="w-3.5 h-3.5" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
