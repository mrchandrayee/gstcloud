"use client"
import { useParams } from "next/navigation"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast"
import { MOCK_CLIENTS } from "@/lib/mock/accountant"
import { formatCurrency } from "@/lib/utils"
import { Download, BarChart3, FileText, CheckCircle } from "lucide-react"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"

const monthlyData = [
  { month: "Sep", invoices: 15, value: 850000 },
  { month: "Oct", invoices: 18, value: 1020000 },
  { month: "Nov", invoices: 20, value: 1150000 },
  { month: "Dec", invoices: 17, value: 980000 },
  { month: "Jan", invoices: 23, value: 1420000 },
]

export default function ClientReportsPage() {
  const { id } = useParams<{ id: string }>()
  const { success } = useToast()
  const client = MOCK_CLIENTS.find((c) => c.id === id)

  const exportReport = async (format: string) => {
    success(`Exported as ${format}`, "Client report downloaded.")
  }

  return (
    <AccountantLayout breadcrumbs={[
      { label: "Dashboard", href: "/accountant/dashboard" },
      { label: "Clients", href: "/accountant/clients" },
      { label: "Reports" },
    ]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Client Reports</h1>
          <p className="text-sm text-gray-500 mt-0.5">{client?.clientName} · January 2024</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportReport("CSV")}><Download className="w-4 h-4" />CSV</Button>
          <Button variant="outline" size="sm" onClick={() => exportReport("Excel")}><Download className="w-4 h-4" />Excel</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Invoices", value: client?.invoicesThisMonth ?? 0, icon: FileText, color: "text-blue-600" },
          { label: "Total Value", value: formatCurrency(client?.totalInvoiceValue ?? 0), icon: BarChart3, color: "text-purple-600" },
          { label: "IRNs Generated", value: client?.irnsThisMonth ?? 0, icon: CheckCircle, color: "text-green-600" },
          { label: "GSTINs", value: client?.gstinCount ?? 0, icon: BarChart3, color: "text-amber-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-500">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-xl font-bold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Invoice Volume — Last 5 Months</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Bar dataKey="invoices" fill="#2563EB" radius={[6, 6, 0, 0]} name="Invoices" maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Tax Breakdown — January 2024</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          {[
            { label: "Taxable Amount", value: formatCurrency((client?.totalInvoiceValue ?? 0) / 1.18) },
            { label: "CGST", value: formatCurrency((client?.totalInvoiceValue ?? 0) * 0.09 / 1.18) },
            { label: "SGST", value: formatCurrency((client?.totalInvoiceValue ?? 0) * 0.09 / 1.18) },
            { label: "Total Tax", value: formatCurrency((client?.totalInvoiceValue ?? 0) * 0.18 / 1.18) },
          ].map((t) => (
            <div key={t.label} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">{t.label}</p>
              <p className="font-semibold text-gray-900 mt-0.5">{t.value}</p>
            </div>
          ))}
        </div>
      </div>
    </AccountantLayout>
  )
}
