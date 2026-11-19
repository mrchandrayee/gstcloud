"use client"
import { useState } from "react"
import { useParams } from "next/navigation"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { MOCK_CLIENT_INVOICES } from "@/lib/mock/accountant"
import { formatCurrency } from "@/lib/utils"
import { Plus, Download } from "lucide-react"

export default function ClientInvoicesPage() {
  const { id } = useParams<{ id: string }>()
  const [statusFilter, setStatusFilter] = useState("")

  const invoices = MOCK_CLIENT_INVOICES.filter((i) => i.clientId === id)
  const filtered = statusFilter ? invoices.filter((i) => i.status === statusFilter) : invoices

  return (
    <AccountantLayout breadcrumbs={[
      { label: "Dashboard", href: "/accountant/dashboard" },
      { label: "Clients", href: "/accountant/clients" },
      { label: "Invoices" },
    ]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Client Invoices</h1>
          <p className="text-sm text-gray-500 mt-0.5">Filing on behalf of client</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Download className="w-4 h-4" />Export</Button>
          <Button size="sm"><Plus className="w-4 h-4" />Create Invoice</Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48"
          options={[
            { value: "", label: "All Statuses" },
            { value: "generated", label: "Generated" },
            { value: "cancelled", label: "Cancelled" },
            { value: "draft", label: "Draft" },
          ]} />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{["Invoice No.", "Date", "Buyer", "GSTIN", "Amount", "Status"].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5 font-medium text-blue-600">{inv.invoiceNumber}</td>
                <td className="px-4 py-3.5 text-gray-500">{inv.date}</td>
                <td className="px-4 py-3.5 text-gray-700 max-w-40 truncate">{inv.buyerName}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-gray-500">{inv.buyerGstin}</td>
                <td className="px-4 py-3.5 font-semibold">{formatCurrency(inv.amount)}</td>
                <td className="px-4 py-3.5">
                  <Badge variant={inv.status === "generated" ? "success" : inv.status === "cancelled" ? "default" : "warning"} dot>
                    {inv.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AccountantLayout>
  )
}
