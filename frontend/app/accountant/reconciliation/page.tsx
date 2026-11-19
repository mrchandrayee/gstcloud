"use client"
import { useState, useMemo } from "react"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/feedback/alert"
import { MOCK_RECONCILIATION, ReconRecord } from "@/lib/mock/accountant"
import { formatCurrency } from "@/lib/utils"
import { Download, CheckCircle, AlertTriangle, XCircle, Search } from "lucide-react"

const statusCfg: Record<string, { label: string; variant: "success" | "warning" | "error" | "info" | "default" }> = {
  matched:               { label: "Matched",              variant: "success" },
  mismatched:            { label: "Mismatched",           variant: "warning" },
  missing_in_purchase:    { label: "Missing in Purchase",  variant: "error"   },
  missing_in_gstr2b:      { label: "Missing in GSTR-2B",   variant: "error"   },
}

export default function ReconciliationPage() {
  const [statusFilter, setStatusFilter] = useState("")
  const [clientFilter, setClientFilter] = useState("")

  const filtered = useMemo(() => {
    return MOCK_RECONCILIATION.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false
      return true
    })
  }, [statusFilter])

  const matched = MOCK_RECONCILIATION.filter((r) => r.status === "matched")
  const mismatched = MOCK_RECONCILIATION.filter((r) => r.status === "mismatched")
  const missing = MOCK_RECONCILIATION.filter((r) => r.status.startsWith("missing"))

  const totalTax = filtered.reduce((s, r) => s + r.totalTax, 0)
  const matchedTax = matched.reduce((s, r) => s + r.totalTax, 0)
  const unmatchedTax = totalTax - matchedTax
  const matchRate = ((matched.length / MOCK_RECONCILIATION.length) * 100).toFixed(1)

  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "GST Reconciliation" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">GST Reconciliation</h1>
          <p className="text-sm text-gray-500 mt-0.5">Purchase register vs GSTR-2B matching</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Download className="w-4 h-4" />Export</Button>
          <Button size="sm">Run Reconciliation</Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {[
          { label: "Total Records", value: MOCK_RECONCILIATION.length, color: "text-gray-900" },
          { label: "Matched", value: matched.length, color: "text-green-600" },
          { label: "Mismatched", value: mismatched.length, color: "text-amber-600" },
          { label: "Missing", value: missing.length, color: "text-red-600" },
          { label: "Match Rate", value: `${matchRate}%`, color: "text-blue-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tax summary */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Tax Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-xs text-gray-500">Matched ITC</p>
            <p className="text-lg font-bold text-green-700">{formatCurrency(matchedTax)}</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg">
            <p className="text-xs text-gray-500">Unmatched ITC</p>
            <p className="text-lg font-bold text-amber-700">{formatCurrency(unmatchedTax)}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-gray-500">Total ITC Claimed</p>
            <p className="text-lg font-bold text-blue-700">{formatCurrency(totalTax)}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "", label: "All Statuses" },
              { value: "matched", label: "Matched" },
              { value: "mismatched", label: "Mismatched" },
              { value: "missing_in_purchase", label: "Missing in Purchase" },
              { value: "missing_in_gstr2b", label: "Missing in GSTR-2B" },
            ]} />
          <Select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}
            options={[{ value: "", label: "All Clients" }]} />
          <Select options={[{ value: "", label: "Period: January 2024" }]} />
        </div>
      </div>

      {/* Reconciliation table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {["Invoice", "Date", "Supplier", "Taxable", "IGST", "CGST", "SGST", "Total Tax", "Status", "Discrepancy"].map((h) => (
                  <th key={h} className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((r) => {
                const cfg = statusCfg[r.status]
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-3 py-3 font-mono text-xs text-blue-600">{r.invoiceNumber}</td>
                    <td className="px-3 py-3 text-gray-500 text-xs">{r.date}</td>
                    <td className="px-3 py-3">
                      <p className="text-xs text-gray-900 max-w-32 truncate">{r.supplierName}</p>
                      <p className="text-xs font-mono text-gray-400">{r.supplierGstin}</p>
                    </td>
                    <td className="px-3 py-3 font-medium text-xs">{formatCurrency(r.taxableAmount)}</td>
                    <td className="px-3 py-3 text-xs text-gray-600">{r.igst > 0 ? formatCurrency(r.igst) : "—"}</td>
                    <td className="px-3 py-3 text-xs text-gray-600">{r.cgst > 0 ? formatCurrency(r.cgst) : "—"}</td>
                    <td className="px-3 py-3 text-xs text-gray-600">{r.sgst > 0 ? formatCurrency(r.sgst) : "—"}</td>
                    <td className="px-3 py-3 font-semibold text-xs">{formatCurrency(r.totalTax)}</td>
                    <td className="px-3 py-3"><Badge variant={cfg.variant} dot className="text-xs">{cfg.label}</Badge></td>
                    <td className="px-3 py-3 text-xs text-gray-500 max-w-48">{r.discrepancy ?? "—"}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AccountantLayout>
  )
}
