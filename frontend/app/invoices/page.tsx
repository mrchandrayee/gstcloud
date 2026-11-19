"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import { Modal } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { mockInvoices } from "@/lib/mock-data"
import { Invoice } from "@/types"
import {
  FileText,
  Plus,
  Search,
  Download,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Printer,
  Trash2,
} from "lucide-react"

export default function InvoicesListPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState("1")
  const [cancelRemarks, setCancelRemarks] = useState("")

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.buyerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.gstin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inv.irn && inv.irn.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = statusFilter === "all" || inv.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const copyIRN = (irn?: string) => {
    if (!irn) return
    navigator.clipboard.writeText(irn)
    toast("success", "IRN Copied", "64-character IRN copied to clipboard.")
  }

  const handleCancelInvoice = () => {
    if (!selectedInvoice) return
    setInvoices(
      invoices.map((inv) =>
        inv.id === selectedInvoice.id ? { ...inv, status: "cancelled" } : inv
      )
    )
    setIsCancelModalOpen(false)
    toast("success", "IRN Cancelled", `Invoice ${selectedInvoice.invoiceNumber} cancelled on IRP.`)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "E-Invoices & IRN Management" }]} />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">E-Invoices (IRN Registry)</h1>
            <p className="text-sm text-slate-500 mt-1">
              Generate, query, download, and cancel registered GST e-invoices with Government IRP.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/irn-search">
              <Button variant="outline" size="sm" className="text-xs font-semibold">
                <Search className="w-3.5 h-3.5 mr-1" /> Search IRN
              </Button>
            </Link>
            <Link href="/invoices/create">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
                <Plus className="w-3.5 h-3.5 mr-1" /> Generate New E-Invoice
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Total Invoices</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{invoices.length}</p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-emerald-600 font-medium">Active IRNs</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {invoices.filter((i) => i.status === "generated").length}
            </p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-red-600 font-medium">Cancelled IRNs</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {invoices.filter((i) => i.status === "cancelled").length}
            </p>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <p className="text-xs text-blue-600 font-medium">Total Invoiced Value</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              ₹{invoices.reduce((acc, i) => acc + i.totalAmount, 0).toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Invoice #, Buyer, IRN..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Status Filter:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700"
            >
              <option value="all">All Invoices</option>
              <option value="generated">Generated (Active)</option>
              <option value="cancelled">Cancelled</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Invoice # & Date</th>
                  <th className="py-3 px-4">Supplier GSTIN</th>
                  <th className="py-3 px-4">Buyer Entity</th>
                  <th className="py-3 px-4">Invoice Value</th>
                  <th className="py-3 px-4">IRN Hash</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <Link href={`/invoices/${inv.id}`} className="font-semibold text-blue-600 hover:underline">
                        {inv.invoiceNumber}
                      </Link>
                      <p className="text-[11px] text-slate-400">{inv.invoiceDate}</p>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-700">{inv.supplierGstin}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {inv.buyerName}
                      <p className="text-[11px] font-mono text-slate-400">{inv.buyerGstin}</p>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      ₹{inv.totalAmount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4">
                      {inv.irn ? (
                        <button
                          onClick={() => copyIRN(inv.irn)}
                          className="font-mono text-[11px] text-slate-600 hover:text-blue-600 flex items-center gap-1"
                          title={inv.irn}
                        >
                          {inv.irn.slice(0, 12)}...
                          <Copy className="w-3 h-3 text-slate-400" />
                        </button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link href={`/invoices/${inv.id}`}>
                          <Button variant="outline" size="sm" className="h-7 px-2 text-[11px]">
                            View
                          </Button>
                        </Link>

                        {inv.status === "generated" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedInvoice(inv)
                              setIsCancelModalOpen(true)
                            }}
                            className="h-7 px-2 text-[11px] text-red-600 hover:bg-red-50"
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cancellation Modal */}
        <Modal
          open={isCancelModalOpen}
          onClose={() => setIsCancelModalOpen(false)}
          title={`Cancel IRN: ${selectedInvoice?.invoiceNumber}`}
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              IRN can only be cancelled within 24 hours of issuance. Once cancelled on Government IRP, the invoice number cannot be re-used.
            </p>

            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Reason Code *</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              >
                <option value="1">1 — Duplicate Transaction</option>
                <option value="2">2 — Data Entry Error</option>
                <option value="3">3 — Order Cancelled by Buyer</option>
                <option value="4">4 — Other</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Cancellation Remarks *</label>
              <textarea
                rows={3}
                required
                value={cancelRemarks}
                onChange={(e) => setCancelRemarks(e.target.value)}
                placeholder="Enter mandatory audit remarks for NIC cancellation..."
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsCancelModalOpen(false)}>
                Abort
              </Button>
              <Button variant="danger" size="sm" onClick={handleCancelInvoice}>
                Confirm Government IRP Cancellation
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
