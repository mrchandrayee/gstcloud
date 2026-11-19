"use client"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { InvoiceStatusBadge } from "@/components/business/invoice-status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/feedback/alert"
import { Modal } from "@/components/ui/modal"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/toast"
import { MOCK_INVOICES } from "@/lib/mock/business"
import { formatCurrency } from "@/lib/utils"
import { simulateIRNGeneration } from "@/lib/mock/business"
import { useState } from "react"
import {
  Download, Printer, XCircle, Copy, CheckCircle,
  ArrowLeft, Zap, QrCode,
} from "lucide-react"

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { success, error: toastError } = useToast()
  const invoice = MOCK_INVOICES.find((i) => i.id === id)

  const [generating, setGenerating] = useState(false)
  const [liveIrn, setLiveIrn] = useState<{ irn: string; ackNo: string; ackDate: string } | null>(null)
  const [cancelModal, setCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState("1")
  const [cancelLoading, setCancelLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!invoice) {
    return (
      <BusinessLayout>
        <div className="text-center py-16">
          <p className="text-gray-500">Invoice not found.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>Go Back</Button>
        </div>
      </BusinessLayout>
    )
  }

  const irn = liveIrn?.irn ?? invoice.irn
  const ackNo = liveIrn?.ackNo ?? invoice.ackNo
  const ackDate = liveIrn?.ackDate ?? invoice.ackDate

  const copyIrn = () => {
    if (!irn) return
    navigator.clipboard.writeText(irn)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleGenerateIrn = async () => {
    setGenerating(true)
    const res = await simulateIRNGeneration(invoice.id)
    setGenerating(false)
    if (res.success && res.irn && res.ackNo && res.ackDate) {
      setLiveIrn({ irn: res.irn, ackNo: res.ackNo, ackDate: res.ackDate })
      success("IRN Generated", "Invoice has been registered successfully.")
    } else {
      toastError("Generation Failed", res.error ?? "Please try again.")
    }
  }

  const handleCancel = async () => {
    setCancelLoading(true)
    await new Promise((r) => setTimeout(r, 1200))
    setCancelLoading(false)
    setCancelModal(false)
    success("IRN Cancelled", `${invoice.invoiceNumber} has been cancelled.`)
  }

  const hasIrn = !!irn || invoice.status === "irn_generated"

  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "Sales Invoices", href: "/business/invoices" },
      { label: invoice.invoiceNumber },
    ]}>
      <PageHeader
        title={invoice.invoiceNumber}
        subtitle={`Created ${invoice.createdAt.slice(0, 10)} by ${invoice.createdBy}`}
        actions={
          <div className="flex items-center gap-2">
            <InvoiceStatusBadge status={invoice.status} />
            <Button variant="outline" size="sm"><Printer className="w-4 h-4" />Print</Button>
            <Button variant="outline" size="sm"><Download className="w-4 h-4" />PDF</Button>
            {invoice.status === "draft" && (
              <Button size="sm" onClick={handleGenerateIrn} loading={generating}>
                <Zap className="w-4 h-4" />
                Generate IRN
              </Button>
            )}
            {(invoice.status === "irn_generated" || liveIrn) && (
              <Button variant="danger" size="sm" onClick={() => setCancelModal(true)}>
                <XCircle className="w-4 h-4" />
                Cancel IRN
              </Button>
            )}
          </div>
        }
      />

      {invoice.environment === "sandbox" && (
        <Alert variant="info" className="mb-5">
          This invoice was generated in the <strong>Sandbox</strong> environment. It is not a real GST transaction.
        </Alert>
      )}

      {/* IRN Banner */}
      {hasIrn && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <p className="font-semibold text-green-900">IRN Generated</p>
                <Badge variant="success">Registered</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-green-700/70 text-xs mb-1">IRN (64-character hash)</p>
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono text-green-800 break-all">{irn?.slice(0, 32)}…</code>
                    <button onClick={copyIrn} className="shrink-0 p-1 hover:bg-green-100 rounded">
                      {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5 text-green-600" />}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-green-700/70 text-xs mb-1">Ack. No.</p>
                    <p className="text-xs font-mono text-green-800">{ackNo}</p>
                  </div>
                  <div>
                    <p className="text-green-700/70 text-xs mb-1">Ack. Date</p>
                    <p className="text-xs text-green-800">{ackDate?.slice(0, 10)}</p>
                  </div>
                </div>
              </div>
            </div>
            {/* QR placeholder */}
            <div className="w-16 h-16 bg-white border border-green-200 rounded-lg flex items-center justify-center shrink-0">
              <QrCode className="w-8 h-8 text-green-400" />
            </div>
          </div>
        </div>
      )}

      {/* Invoice body */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Supplier / Buyer header */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 p-6 bg-gray-50">
          <div className="pb-5 sm:pb-0 sm:pr-6">
            <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Supplier</p>
            <p className="font-bold text-gray-900">{invoice.fromName}</p>
            <p className="text-sm font-mono text-gray-500">{invoice.fromGstin}</p>
          </div>
          <div className="pt-5 sm:pt-0 sm:pl-6">
            <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Buyer</p>
            <p className="font-bold text-gray-900">{invoice.buyer.legalName}</p>
            {invoice.buyer.gstin && <p className="text-sm font-mono text-gray-500">{invoice.buyer.gstin}</p>}
            <p className="text-sm text-gray-500">{invoice.buyer.city}, {invoice.buyer.state}</p>
          </div>
        </div>

        {/* Invoice meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-6 py-4 border-t border-gray-100">
          {[
            { label: "Invoice Number", value: invoice.invoiceNumber },
            { label: "Invoice Date", value: invoice.invoiceDate },
            { label: "Document Type", value: { INV: "Tax Invoice", CRN: "Credit Note", DBN: "Debit Note", BIL: "Bill of Supply" }[invoice.documentType] ?? invoice.documentType },
            { label: "Place of Supply", value: invoice.placeOfSupply },
          ].map((m) => (
            <div key={m.label}>
              <p className="text-xs text-gray-400">{m.label}</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Items table */}
        <div className="overflow-x-auto border-t border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["#", "Description", "HSN/SAC", "Qty", "Rate", "Taxable", "GST", "Total"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {invoice.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="px-4 py-3.5 text-gray-400">{idx + 1}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-900">{item.description}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-gray-500 text-xs">{item.hsnSac}</td>
                  <td className="px-4 py-3.5">{item.quantity} {item.unit}</td>
                  <td className="px-4 py-3.5">{formatCurrency(item.unitPrice)}</td>
                  <td className="px-4 py-3.5 font-medium">{formatCurrency(item.taxableAmount)}</td>
                  <td className="px-4 py-3.5 text-gray-600 text-xs">
                    {item.cgst > 0 ? `CGST ${formatCurrency(item.cgst)} + SGST ${formatCurrency(item.sgst)}`
                      : `IGST ${formatCurrency(item.igst)}`}
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="px-6 py-5 border-t border-gray-100">
          <div className="max-w-xs ml-auto space-y-2 text-sm">
            <div className="flex justify-between text-gray-600"><span>Taxable Amount</span><span>{formatCurrency(invoice.taxableAmount)}</span></div>
            {invoice.totalCgst > 0 && (
              <>
                <div className="flex justify-between text-gray-600"><span>CGST</span><span>{formatCurrency(invoice.totalCgst)}</span></div>
                <div className="flex justify-between text-gray-600"><span>SGST</span><span>{formatCurrency(invoice.totalSgst)}</span></div>
              </>
            )}
            {invoice.totalIgst > 0 && (
              <div className="flex justify-between text-gray-600"><span>IGST</span><span>{formatCurrency(invoice.totalIgst)}</span></div>
            )}
            <div className="flex justify-between font-bold text-base text-gray-900 pt-2 border-t border-gray-200 mt-2">
              <span>Grand Total</span><span>{formatCurrency(invoice.grandTotal)}</span>
            </div>
          </div>
        </div>

        {invoice.status === "cancelled" && (
          <div className="px-6 py-4 bg-red-50 border-t border-red-200">
            <p className="text-sm text-red-700"><strong>Cancelled:</strong> {invoice.cancelReason}</p>
            {invoice.cancelledAt && <p className="text-xs text-red-500 mt-1">on {invoice.cancelledAt.slice(0, 10)}</p>}
          </div>
        )}
      </div>

      {/* Cancel modal */}
      <Modal
        open={cancelModal}
        onClose={() => setCancelModal(false)}
        title="Cancel IRN"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCancelModal(false)}>Go Back</Button>
            <Button variant="danger" size="sm" onClick={handleCancel} loading={cancelLoading}>Confirm Cancellation</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Alert variant="error">IRN cancellation is permanent and only allowed within 24 hours of generation.</Alert>
          <Select label="Reason" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)}
            options={[
              { value: "1", label: "Duplicate" },
              { value: "2", label: "Data Entry Error" },
              { value: "3", label: "Order Cancelled" },
              { value: "4", label: "Others" },
            ]} />
          <Input label="Remarks (optional)" placeholder="Additional details…" />
        </div>
      </Modal>
    </BusinessLayout>
  )
}
