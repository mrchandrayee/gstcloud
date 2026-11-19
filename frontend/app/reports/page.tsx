"use client"

import { useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { mockGstins } from "@/lib/mock-data"
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Calendar,
  CheckCircle2,
  Clock,
} from "lucide-react"

export default function ReportsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [reportType, setReportType] = useState("invoice")
  const [dateRange, setDateRange] = useState("30d")
  const [selectedGstin, setSelectedGstin] = useState("all")
  const [exportFormat, setExportFormat] = useState("csv")
  const [generating, setGenerating] = useState(false)

  const reportCategories = [
    { id: "invoice", title: "Comprehensive Invoice Ledger", desc: "Complete B2B, B2G and export invoice register with taxable split and IRN hashes." },
    { id: "irn", title: "IRN Registration & Status Report", desc: "Detailed Government Ack numbers, QR code links and cancellation audit log." },
    { id: "api-usage", title: "API Usage & Quota Consumption", desc: "Endpoint breakdown, latency percentiles, and 4xx/5xx error frequency report." },
    { id: "gstin", title: "GSTIN Entity Activity Summary", desc: "Volume, invoice count, and GSP proxy connection status per registered taxpayer." },
    { id: "failed", title: "Failed Payload Exception Report", desc: "Validation rejections, checksum failures, and NIC upstream error codes." },
    { id: "eway", title: "E-Way Bill Movement Register", desc: "Transporter IDs, vehicle assignments, and expired consignment log." },
  ]

  const recentDownloads = [
    { title: "Invoice_Ledger_January_2025.csv", date: "Jan 15, 2025", size: "2.4 MB", type: "CSV" },
    { title: "IRN_Audit_Q3_2024.xlsx", date: "Jan 10, 2025", size: "8.1 MB", type: "Excel" },
    { title: "API_Performance_Dec_2024.pdf", date: "Jan 02, 2025", size: "1.2 MB", type: "PDF" },
  ]

  const handleGenerateReport = () => {
    setGenerating(true)
    setTimeout(() => {
      setGenerating(false)
      const filename = `Report_${reportType.toUpperCase()}_${Date.now()}.${exportFormat === "excel" ? "xlsx" : exportFormat}`
      toast("success", "Report Generated", `${filename} is ready for download.`)
    }, 1000)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "Reports & Analytics", href: "/analytics" }, { label: "Reports Center" }]} />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Statutory & Audit Reports Center</h1>
          <p className="text-sm text-slate-500 mt-1">
            Generate and export e-invoice filing summaries, API logs, and reconciliation statements.
          </p>
        </div>

        {/* Generator Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">1. Select Report Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {reportCategories.map((cat) => (
                <div
                  key={cat.id}
                  onClick={() => setReportType(cat.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    reportType === cat.id
                      ? "border-blue-600 bg-blue-50/50 shadow-sm ring-1 ring-blue-600"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="font-semibold text-xs text-slate-900">{cat.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{cat.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">2. Scope & Export Settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Time Horizon</label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days (Current Month)</option>
                  <option value="90d">Last Quarter (90 Days)</option>
                  <option value="fy">Current Financial Year (2024-25)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Target GSTIN</label>
                <select
                  value={selectedGstin}
                  onChange={(e) => setSelectedGstin(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="all">All Registered GSTINs (Consolidated)</option>
                  {mockGstins.map((g) => (
                    <option key={g.id} value={g.gstin}>
                      {g.gstin} ({g.tradeName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Export Format</label>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="csv">CSV (Comma Separated Values)</option>
                  <option value="excel">Microsoft Excel (.xlsx)</option>
                  <option value="pdf">Formatted PDF Document</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t flex justify-end">
            <Button
              disabled={generating}
              onClick={handleGenerateReport}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-6 flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              {generating ? "Compiling Audit Data..." : "Generate & Download Report"}
            </Button>
          </div>
        </div>

        {/* Recently Generated Downloads */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Recently Generated Reports Archive</h3>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {recentDownloads.map((item, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
                    {item.type === "Excel" ? <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> : <FileText className="w-4 h-4 text-blue-600" />}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-[11px] text-slate-400">Created on {item.date} · File size: {item.size}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="h-7 text-[11px]">
                  <Download className="w-3 h-3 mr-1" /> Re-download
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
