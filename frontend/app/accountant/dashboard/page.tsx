"use client"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { StatCard } from "@/components/data-display/stat-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { useWorkspaceStore, MOCK_CLIENTS } from "@/lib/workspace-store"
import { Users, FileText, AlertTriangle, Calendar, Plus, ArrowRight, ChevronRight } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export default function AccountantDashboardPage() {
  const { user, activeWorkspace, setActiveClient } = useWorkspaceStore()
  const firstName = user?.name?.split(" ")[0] ?? "there"
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  const needsAttention = MOCK_CLIENTS.filter((c) => c.delegationStatus === "pending")

  const handleClientSelect = (client: typeof MOCK_CLIENTS[0]) => {
    setActiveClient(client.id, client.clientName, client.clientGstin)
  }

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard" }]}>
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-0.5 text-sm">
            Sharma & Associates · {MOCK_CLIENTS.length} clients managed
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/accountant/clients/add">
            <Plus className="w-4 h-4" />
            Add Client
          </Link>
        </Button>
      </div>

      {/* Attention banner */}
      {needsAttention.length > 0 && (
        <Alert variant="warning" title={`${needsAttention.length} client pending setup`} className="mb-6">
          {needsAttention.map((c) => c.clientName).join(", ")} needs delegation confirmation.{" "}
          <Link href="/accountant/clients" className="underline font-medium">Review now</Link>
        </Alert>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Clients" value={MOCK_CLIENTS.length}
          subtitle="3 active, 1 pending" icon={Users} iconColor="green" />
        <StatCard title="Invoices This Month" value="142"
          subtitle="Across all clients" icon={FileText} iconColor="blue"
          trend={{ value: 8, label: "vs last month" }} />
        <StatCard title="Clients Need Attention" value="1"
          subtitle="Pending setup" icon={AlertTriangle} iconColor="amber" />
        <StatCard title="Filings This Week" value="5"
          subtitle="2 due today" icon={Calendar} iconColor="red" />
      </div>

      {/* Attention cards */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-amber-900 mb-3">⚠ Clients Needing Attention</h2>
        <div className="space-y-2">
          {[
            { client: "ACME Technologies Pvt Ltd", issue: "GSTIN OTP verification pending since 3 days", action: "Verify Now" },
            { client: "Metro Retail Ltd", issue: "GSTR-3B filing due in 2 days", action: "View Filing" },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">{item.client}</p>
                <p className="text-xs text-gray-500">{item.issue}</p>
              </div>
              <Button size="xs" variant="outline">{item.action}</Button>
            </div>
          ))}
        </div>
      </div>

      {/* Client quick access */}
      <div className="mb-6">
        <h2 className="text-base font-semibold text-gray-900 mb-3">Recent Clients</h2>
        <div className="flex flex-wrap gap-2">
          {MOCK_CLIENTS.slice(0, 6).map((c) => (
            <button
              key={c.id}
              onClick={() => handleClientSelect(c)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:border-blue-300 hover:text-blue-700 transition-colors"
            >
              {c.clientName.split(" ")[0]}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ))}
          <Link
            href="/accountant/clients"
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-sm font-medium text-blue-600 hover:bg-blue-100 transition-colors"
          >
            All Clients <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Client table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">All Clients</h2>
          <Link href="/accountant/clients" className="text-sm text-blue-600 font-medium flex items-center gap-1">
            Manage <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Client", "GSTINs", "Invoices This Month", "Status", "Last Activity", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {MOCK_CLIENTS.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-medium text-gray-900">{c.clientName}</p>
                    <p className="text-xs font-mono text-gray-400">{c.clientGstin}</p>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-700">{c.gstinCount}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-700">{c.invoicesThisMonth}</td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={c.delegationStatus === "active" ? "success" : "warning"}
                      dot
                    >
                      {c.delegationStatus === "active" ? "Active" : "Pending Setup"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">{c.lastActivity ?? "—"}</td>
                  <td className="px-4 py-3.5">
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => handleClientSelect(c)}
                    >
                      Work on client <ArrowRight className="w-3 h-3" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AccountantLayout>
  )
}
