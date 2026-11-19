"use client"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ProgressBar } from "@/components/ui/progress"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { formatCurrency } from "@/lib/utils"
import { MOCK_CLIENTS } from "@/lib/mock/accountant"

export default function AccountantBillingPage() {
  const { activeWorkspace } = useWorkspaceStore()
  const org = activeWorkspace?.organization
  const irnPct = org ? Math.round((org.irnUsed / org.irnLimit) * 100) : 0

  const accountantPaysClients = MOCK_CLIENTS.filter((c) => c.billingModel === "accountant_pays" && c.delegationStatus === "active").length
  const clientPaysClients = MOCK_CLIENTS.filter((c) => c.billingModel === "client_pays" && c.delegationStatus === "active").length

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "Settings", href: "/accountant/settings" }, { label: "Billing" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Firm Billing</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your firm&apos;s subscription and client usage</p>
      </div>
      <div className="max-w-2xl space-y-5">
        {/* Current plan */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3">
                <p className="font-semibold text-gray-900">Growth Plan</p>
                <Badge variant="info">Current</Badge>
              </div>
              <p className="text-sm text-gray-500">₹2,999/month · Renews 1 Feb 2024</p>
            </div>
            <Button size="sm" variant="outline">Upgrade</Button>
          </div>
          <div className="space-y-3 pt-3 border-t border-gray-100">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">Client GSTINs (Firm Pays)</span>
                <span className="font-medium">{org?.gstinCount ?? 24} / {org?.gstinLimit ?? 25}</span>
              </div>
              <ProgressBar value={Math.round(((org?.gstinCount ?? 24) / (org?.gstinLimit ?? 25)) * 100)} color="blue" size="sm" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">IRNs Generated (All Clients)</span>
                <span className="font-medium">{org?.irnUsed?.toLocaleString("en-IN")} / {org?.irnLimit?.toLocaleString("en-IN")}</span>
              </div>
              <ProgressBar value={irnPct} color={irnPct >= 80 ? "amber" : "blue"} size="sm" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">Team Seats</span>
                <span className="font-medium">{org?.seatCount ?? 4} / {org?.seatLimit ?? 5}</span>
              </div>
              <ProgressBar value={Math.round(((org?.seatCount ?? 4) / (org?.seatLimit ?? 5)) * 100)} color="blue" size="sm" />
            </div>
          </div>
        </div>

        {/* Billing model breakdown */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Billing Model Breakdown</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-xl">
              <p className="text-xs text-gray-500">Firm Pays</p>
              <p className="text-2xl font-bold text-blue-700">{accountantPaysClients}</p>
              <p className="text-xs text-gray-500 mt-0.5">clients on your subscription</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-xl">
              <p className="text-xs text-gray-500">Client Pays</p>
              <p className="text-2xl font-bold text-purple-700">{clientPaysClients}</p>
              <p className="text-xs text-gray-500 mt-0.5">clients with own subscription</p>
            </div>
          </div>
        </div>

        {/* Billing history */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Billing History</h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{["Invoice", "Date", "Plan", "Amount", "Status"].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {[
                { id: "INV-2024-001", date: "2024-01-01", plan: "Growth", amount: 2999, status: "paid" },
                { id: "INV-2023-012", date: "2023-12-01", plan: "Growth", amount: 2999, status: "paid" },
              ].map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3.5 font-mono text-xs">{inv.id}</td>
                  <td className="px-4 py-3.5 text-gray-500">{inv.date}</td>
                  <td className="px-4 py-3.5">{inv.plan}</td>
                  <td className="px-4 py-3.5 font-semibold">{formatCurrency(inv.amount)}</td>
                  <td className="px-4 py-3.5"><Badge variant="success" dot>Paid</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AccountantLayout>
  )
}
