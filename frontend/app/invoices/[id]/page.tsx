"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { Modal } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { mockInvoices } from "@/lib/mock-data"
import {
  FileText,
  Printer,
  Download,
  Copy,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  XCircle,
} from "lucide-react"

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { toast, success, error: toastError, warning, info } = useToast()

  const invoice = mockInvoices.find((i) => i.id === id) || mockInvoices[0]
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState("1")
  const [cancelRemarks, setCancelRemarks] = useState("")

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast("success", "Copied", `${label} copied to clipboard.`)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    toast("success", "PDF Generated", `Invoice_${invoice.invoiceNumber}.pdf downloaded.`)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "E-Invoices", href: "/invoices" },
            { label: invoice.invoiceNumber },
          ]}
        />

        {/* Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/invoices">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold font-mono text-slate-900">{invoice.invoiceNumber}</h1>
                <StatusBadge status={invoice.status} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Issued on {invoice.invoiceDate} · Document Type: <span className="font-semibold text-slate-700">{invoice.documentType}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint} className="text-xs font-semibold">
              <Printer className="w-3.5 h-3.5 mr-1" /> Print
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadPDF} className="text-xs font-semibold">
              <Download className="w-3.5 h-3.5 mr-1" /> Download PDF
            </Button>
            {invoice.status === "generated" && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsCancelModalOpen(true)}
                className="text-xs font-semibold"
              >
                Cancel IRN
              </Button>
            )}
          </div>
        </div>

        {/* Printable Tax Invoice Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6 print:border-none print:shadow-none">
          {/* Government IRP Verification Banner */}
          <div className="p-4 bg-slate-50 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Government Invoice Reference Number (IRN)
              </span>
              <p className="font-mono text-xs font-bold text-blue-700 break-all">{invoice.irn || "—"}</p>
              <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono pt-1">
                <span>Ack No: {invoice.ackNo || "182901928471"}</span>
                <span>Ack Date: {invoice.ackDate || "2025-01-15 14:30:00"}</span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center p-2 bg-white border rounded-xl shadow-xs shrink-0 w-24 h-24">
              <QrCode className="w-16 h-16 text-slate-800" />
              <span className="text-[9px] font-mono text-slate-400">NIC Signed QR</span>
            </div>
          </div>

          {/* Parties: Supplier & Buyer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs border-y py-6">
            <div className="space-y-1.5">
              <span className="text-slate-400 font-semibold uppercase text-[10px]">Seller / Supplier Details</span>
              <p className="font-bold text-slate-900 text-sm">{invoice.supplierName}</p>
              <p className="font-mono font-bold text-blue-600">GSTIN: {invoice.supplierGstin}</p>
              <p className="text-slate-600">MIDC Industrial Estate, Andheri East, Mumbai, Maharashtra 400093</p>
              <p className="text-slate-500">State Code: 27 (Maharashtra)</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-slate-400 font-semibold uppercase text-[10px]">Buyer / Consignee Details</span>
              <p className="font-bold text-slate-900 text-sm">{invoice.buyerName}</p>
              <p className="font-mono font-bold text-blue-600">GSTIN: {invoice.buyerGstin}</p>
              <p className="text-slate-600">Plot 44, Electronic City Phase 1, Bengaluru, Karnataka 560100</p>
              <p className="text-slate-500">Place of Supply (POS): 29 (Karnataka)</p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b text-slate-500 uppercase font-semibold">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3">HSN Code</th>
                  <th className="py-2.5 px-3">Qty</th>
                  <th className="py-2.5 px-3">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Taxable Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-3 text-slate-400">1</td>
                  <td className="py-3 px-3 font-medium text-slate-800">Enterprise Cloud ERP Integration SLA</td>
                  <td className="py-3 px-3 font-mono text-slate-600">998313</td>
                  <td className="py-3 px-3">1 NOS</td>
                  <td className="py-3 px-3 font-mono">₹{invoice.taxableAmount.toLocaleString("en-IN")}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                    ₹{invoice.taxableAmount.toLocaleString("en-IN")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Tax Calculation Totals */}
          <div className="border-t pt-4 flex justify-end">
            <div className="w-full sm:w-72 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Assessable Taxable Amount:</span>
                <span className="font-mono font-semibold">₹{invoice.taxableAmount.toLocaleString("en-IN")}</span>
              </div>
              {invoice.igstAmount > 0 ? (
                <div className="flex justify-between text-slate-600">
                  <span>Integrated GST (18% IGST):</span>
                  <span className="font-mono font-semibold text-blue-600">₹{invoice.igstAmount.toLocaleString("en-IN")}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Central GST (9% CGST):</span>
                    <span className="font-mono font-semibold text-blue-600">₹{invoice.cgstAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>State GST (9% SGST):</span>
                    <span className="font-mono font-semibold text-blue-600">₹{invoice.sgstAmount.toLocaleString("en-IN")}</span>
                  </div>
                </>
              )}
              <div className="border-t pt-2 flex justify-between text-sm font-bold text-slate-900">
                <span>Total Invoice Value:</span>
                <span className="text-blue-700 font-mono">₹{invoice.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cancel Modal */}
        <Modal
          open={isCancelModalOpen}
          onClose={() => setIsCancelModalOpen(false)}
          title="Cancel Registered IRN"
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              Submit cancellation request to Government NIC IRP portal for invoice <span className="font-bold">{invoice.invoiceNumber}</span>.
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
                <option value="3">3 — Order Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Remarks *</label>
              <textarea
                rows={3}
                value={cancelRemarks}
                onChange={(e) => setCancelRemarks(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Reason details..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsCancelModalOpen(false)}>
                Abort
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setIsCancelModalOpen(false)
                  toast("success", "IRN Cancelled", "Cancellation acknowledgement recorded.")
                }}
              >
                Confirm Cancellation
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
