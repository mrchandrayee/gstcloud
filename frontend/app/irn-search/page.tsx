"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import { useToast } from "@/components/ui/toast"
import { Search, FileText, QrCode, CheckCircle2, Copy, ExternalLink, ArrowRight } from "lucide-react"

export default function IRNSearchPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [searchType, setSearchType] = useState<"irn" | "doc">("irn")
  const [irnInput, setIrnInput] = useState("3490b8f0923a1029384710293847102938471029384710293847102938471029")
  const [docNumber, setDocNumber] = useState("INV/2025/001")
  const [supplierGstin, setSupplierGstin] = useState("27AABCU9603R1ZM")
  const [finYear, setFinYear] = useState("2024-25")
  const [searching, setSearching] = useState(false)
  const [searchResult, setSearchResult] = useState<any>(null)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearching(true)
    setTimeout(() => {
      setSearching(false)
      setSearchResult({
        irn: irnInput || "3490b8f0923a1029384710293847102938471029384710293847102938471029",
        invoiceNumber: docNumber || "INV/2025/001",
        ackNo: "1829019284719",
        ackDate: "2025-01-15 14:30:10",
        supplierGstin: supplierGstin || "27AABCU9603R1ZM",
        supplierName: "ACME Technologies Private Limited",
        buyerGstin: "29AAFCD5862R1ZR",
        buyerName: "Infosys Cloud Solutions Ltd",
        totalAmount: 118000,
        status: "generated",
        signedStatus: "DIGITALLY_SIGNED_NIC",
      })
      toast("success", "IRN Record Found", "Retrieved signed payload from Government registry.")
    }, 600)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "E-Invoices", href: "/invoices" }, { label: "IRN Lookup Search" }]} />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Government IRN Lookup & Search</h1>
          <p className="text-sm text-slate-500 mt-1">
            Query live Government IRP registry by 64-character hash or Doc Number + Financial Year.
          </p>
        </div>

        {/* Search Input Box */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex gap-4 border-b pb-3 text-xs">
            <button
              onClick={() => setSearchType("irn")}
              className={`font-semibold pb-1 transition-colors ${
                searchType === "irn" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Search by 64-Character IRN Hash
            </button>
            <button
              onClick={() => setSearchType("doc")}
              className={`font-semibold pb-1 transition-colors ${
                searchType === "doc" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Search by Doc # + Supplier GSTIN + FY
            </button>
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            {searchType === "irn" ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  64-Character IRN String *
                </label>
                <input
                  type="text"
                  required
                  value={irnInput}
                  onChange={(e) => setIrnInput(e.target.value)}
                  placeholder="e.g. 3490b8f0923a1029384710293847102938471029384710293847102938471029"
                  className="w-full px-3 py-2 text-xs font-mono border rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Supplier GSTIN</label>
                  <input
                    type="text"
                    required
                    value={supplierGstin}
                    onChange={(e) => setSupplierGstin(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-xs font-mono uppercase border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Invoice Number</label>
                  <input
                    type="text"
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Financial Year</label>
                  <select
                    value={finYear}
                    onChange={(e) => setFinYear(e.target.value)}
                    className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                  >
                    <option value="2024-25">2024-25</option>
                    <option value="2023-24">2023-24</option>
                  </select>
                </div>
              </div>
            )}

            <Button type="submit" disabled={searching} className="bg-blue-600 text-white text-xs font-semibold px-6">
              {searching ? "Searching IRP..." : "Search Government IRP"}
            </Button>
          </form>
        </div>

        {/* Results Card */}
        {searchResult && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base">{searchResult.invoiceNumber}</span>
                <StatusBadge status={searchResult.status} />
              </div>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Government Verified Active
              </span>
            </div>

            <div className="p-4 bg-slate-50 border rounded-xl font-mono text-xs text-blue-700 break-all">
              <span className="text-slate-400 block font-sans text-[11px] uppercase mb-0.5">IRN:</span>
              {searchResult.irn}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Ack Number:</span>
                <span className="font-mono font-bold text-slate-800">{searchResult.ackNo}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Ack Date:</span>
                <span className="font-medium text-slate-800">{searchResult.ackDate}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Supplier:</span>
                <span className="font-semibold text-slate-800">{searchResult.supplierName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Invoice Value:</span>
                <span className="font-bold text-blue-700">₹{searchResult.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t">
              <Link href="/invoices/1">
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold">
                  View Full Invoice Details <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
