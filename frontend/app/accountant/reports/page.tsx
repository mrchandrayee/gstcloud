"use client"
import { useState } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/toast"
import { MOCK_CONSOLIDATED } from "@/lib/mock/accountant"
import { formatCurrency } from "@/lib/utils"
import { Download, BarChart3, CheckCircle, AlertTriangle, Clock } from "lucide-react"

export default function ConsolidatedReportsPage() {
  const { success } = useToast()
  const [exporting, setExporting] = useState(false)

  const handleExport = async (format: string) => {
    setExporting(true)
    await new Promise((r) => setTimeout(r, 800))
    setExporting(false)
    success(`Exported as ${format}`, "Consolidated report downloaded.")
  }

  const totalInvoices = MOCK_CONSOLIDATED.reduce((s, c) => s + c.totalInvoices, 0)
  const totalValue = MOCK_CONSOLIDATED.reduce((s, c) => s + c.totalValue, 0)
  const totalTax = MOCK_CONSOLIDATED.reduce((s, c) => s + c.totalTax, 0)
  const totalIrns = MOCK_CONSOLIDATED.reduce((s, c) => s + c.irnsGenerated, 0)
  const overdueClients = MOCK_CONSOLIDATED.filter((c) => c.filingStatus === "Overdue").length
  const filedClients = MOCK_CONSOLIDATED.filter((c) => c.filingStatus === "Filed").length

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "Consolidated Reports" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Consolidated Reports</h1>
          <p className="text-sm text-gray-500 mt-0.5">Cross-client summary — January 2024</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleExport("CSV")} loading={exporting}><Download className="w-4 h-4" />CSV</Button>
          <Button variant="outline" size="sm" onClick={() => handleExport("Excel")}><Download className="w-4 h-4" />Excel</Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-6">
        {[
          { label: "Active Clients", value: MOCK_CONSOLIDATED.length, icon: BarChart3, color: "text-blue-600" },
          { label: "Total Invoices", value: totalInvoices, icon: CheckCircle, color: "text-green-600" },
          { label: "Total Value", value: formatCurrency(totalValue), icon: BarChart3, color: "text-purple-600" },
          { label: "Total Tax", value: formatCurrency(totalTax), icon: BarChart3, color: "text-amber-600" },
          { label: "IRNs Generated", value: totalIrns, icon: CheckCircle, color: "text-green-600" },
          { label: "Filing Overdue", value: overdueClients, icon: AlertTriangle, color: "text-red-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-500">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-lg font-bold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Client-wise table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Client-wise Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Client", "GSTIN", "Invoices", "Total Value", "Total Tax", "IRNs", "Cancelled", "Filing Status"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {MOCK_CONSOLIDATED.map((c) => (
                <tr key={c.clientGstin} className="hover:bg-gray-50">
                  <td className="px-4 py-3.5 font-medium text-gray-900">{c.clientName}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-500">{c.clientGstin}</td>
                  <td className="px-4 py-3.5 text-gray-700">{c.totalInvoices}</td>
                  <td className="px-4 py-3.5 font-medium">{formatCurrency(c.totalValue)}</td>
                  <td className="px-4 py-3.5 text-gray-600">{formatCurrency(c.totalTax)}</td>
                  <td className="px-4 py-3.5 text-green-600 font-medium">{c.irnsGenerated}</td>
                  <td className="px-4 py-3.5 text-gray-500">{c.cancelledInvoices}</td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={c.filingStatus === "Filed" ? "success" : c.filingStatus === "Overdue" ? "error" : "warning"}
                      dot
                    >
                      {c.filingStatus}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 border-t-2 border-gray-200">
              <tr className="font-semibold">
                <td className="px-4 py-3.5 text-gray-900">Total ({MOCK_CONSOLIDATED.length} clients)</td>
                <td className="px-4 py-3.5">—</td>
                <td className="px-4 py-3.5 text-gray-900">{totalInvoices}</td>
                <td className="px-4 py-3.5 text-gray-900">{formatCurrency(totalValue)}</td>
                <td className="px-4 py-3.5 text-gray-900">{formatCurrency(totalTax)}</td>
                <td className="px-4 py-3.5 text-gray-900">{totalIrns}</td>
                <td className="px-4 py-3.5 text-gray-500">{MOCK_CONSOLIDATED.reduce((s, c) => s + c.cancelledInvoices, 0)}</td>
                <td className="px-4 py-3.5">
                  <span className="text-xs text-gray-500">{filedClients} filed · {overdueClients} overdue</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </AccountantLayout>
  )
}
