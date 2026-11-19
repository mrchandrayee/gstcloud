"use client"
import { useState } from "react"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/toast"
import { MOCK_GSTINS, MOCK_INVOICES, MOCK_REPORT_SUMMARY } from "@/lib/mock/business"
import { formatCurrency } from "@/lib/utils"
import { InvoiceStatusBadge } from "@/components/business/invoice-status-badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { Download, FileText, BarChart3, TrendingUp } from "lucide-react"

const MONTHS = [
  { value: "2024-01", label: "January 2024" },
  { value: "2023-12", label: "December 2023" },
  { value: "2023-11", label: "November 2023" },
]

const monthlyData = [
  { month: "Sep", invoices: 15, value: 850000 },
  { month: "Oct", invoices: 18, value: 1020000 },
  { month: "Nov", invoices: 20, value: 1150000 },
  { month: "Dec", invoices: 17, value: 980000 },
  { month: "Jan", invoices: 23, value: 1420000 },
]

export default function ReportsPage() {
  const { success } = useToast()
  const [gstinFilter, setGstinFilter] = useState("gstin_001")
  const [period, setPeriod] = useState("2024-01")
  const [generating, setGenerating] = useState(false)

  const handleExport = async (format: string) => {
    setGenerating(true)
    await new Promise((r) => setTimeout(r, 800))
    setGenerating(false)
    success(`Exported as ${format}`, "Your report download has started.")
  }

  const summary = MOCK_REPORT_SUMMARY

  return (
    <BusinessLayout breadcrumbs={[{ label: "Dashboard", href: "/business/dashboard" }, { label: "Reports" }]}>
      <PageHeader
        title="Reports"
        subtitle="GST summary and invoice reports for your business"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExport("CSV")} loading={generating}>
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport("Excel")}>
              <Download className="w-4 h-4" />
              Excel
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <Select label="GSTIN" value={gstinFilter} onChange={(e) => setGstinFilter(e.target.value)}
            options={MOCK_GSTINS.map((g) => ({ value: g.id, label: `${g.gstin} — ${g.tradeName}` }))}
            className="w-72" />
          <Select label="Period" value={period} onChange={(e) => setPeriod(e.target.value)}
            options={MONTHS} className="w-48" />
          <Button size="sm">Generate Report</Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Invoices", value: summary.totalInvoices, sub: `${summary.cancelledInvoices} cancelled` },
          { label: "Total Value", value: formatCurrency(summary.totalValue), sub: "Incl. all taxes" },
          { label: "Total Tax", value: formatCurrency(summary.totalTax), sub: "CGST + SGST + IGST" },
          { label: "IRNs Generated", value: summary.irnsGenerated, sub: `${summary.ewayBills} E-Way Bills` },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className="text-xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Invoice Volume — Last 5 Months</h3>
          <ResponsiveContainer width="100%" height={200}>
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
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Invoice Value Trend (₹)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} name="Value" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tax breakdown */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Tax Breakdown — {period}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          {[
            { label: "Taxable Amount", value: formatCurrency(summary.totalTaxableAmount) },
            { label: "CGST", value: formatCurrency(summary.totalCgst) },
            { label: "SGST", value: formatCurrency(summary.totalSgst) },
            { label: "IGST", value: formatCurrency(summary.totalIgst) },
          ].map((t) => (
            <div key={t.label} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">{t.label}</p>
              <p className="font-semibold text-gray-900 mt-0.5">{t.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Invoice list */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Invoice Ledger</h3>
          <span className="text-xs text-gray-400">{MOCK_INVOICES.length} invoices</span>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {["Invoice No.", "Date", "Buyer", "Taxable", "Tax", "Total", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {MOCK_INVOICES.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-4 py-3.5 font-medium text-blue-600">{inv.invoiceNumber}</td>
                <td className="px-4 py-3.5 text-gray-500">{inv.invoiceDate}</td>
                <td className="px-4 py-3.5 text-gray-700 max-w-36 truncate">{inv.buyer.legalName}</td>
                <td className="px-4 py-3.5">{formatCurrency(inv.taxableAmount)}</td>
                <td className="px-4 py-3.5 text-gray-600">{formatCurrency(inv.totalCgst + inv.totalSgst + inv.totalIgst)}</td>
                <td className="px-4 py-3.5 font-semibold">{formatCurrency(inv.grandTotal)}</td>
                <td className="px-4 py-3.5"><InvoiceStatusBadge status={inv.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BusinessLayout>
  )
}
