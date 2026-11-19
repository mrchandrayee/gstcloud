"use client"
import { useState, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { InvoiceStatusBadge } from "@/components/business/invoice-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { EmptyState } from "@/components/ui/empty-state"
import { DataTable } from "@/components/data-display/data-table"
import { MOCK_INVOICES } from "@/lib/mock/business"
import { Invoice, InvoiceStatus } from "@/types/business"
import { formatCurrency } from "@/lib/utils"
import {
  Plus, Search, Filter, Download, Eye, XCircle,
  FileText, ChevronDown, ArrowDownToLine,
} from "lucide-react"
import { useToast } from "@/components/ui/toast"

const DOC_TYPE_LABELS: Record<string, string> = {
  INV: "Tax Invoice", CRN: "Credit Note", DBN: "Debit Note", BIL: "Bill of Supply",
}

export default function InvoicesPage() {
  const searchParams = useSearchParams()
  const typeFilter = searchParams.get("type")
  const { success, error: toastError } = useToast()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("")
  const [gstinFilter, setGstinFilter] = useState<string>("")
  const [cancelModal, setCancelModal] = useState<Invoice | null>(null)
  const [cancelReason, setCancelReason] = useState("1")
  const [cancelLoading, setCancelLoading] = useState(false)

  const pageTitle = typeFilter === "credit_note" ? "Credit Notes"
    : typeFilter === "debit_note" ? "Debit Notes"
    : "Sales Invoices"

  const filtered = useMemo(() => {
    return MOCK_INVOICES.filter((inv) => {
      if (typeFilter === "credit_note" && inv.documentType !== "CRN") return false
      if (typeFilter === "debit_note" && inv.documentType !== "DBN") return false
      if (!typeFilter && inv.documentType === "CRN") return false
      if (!typeFilter && inv.documentType === "DBN") return false
      if (statusFilter && inv.status !== statusFilter) return false
      if (gstinFilter && inv.fromGstin !== gstinFilter) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.buyer.legalName.toLowerCase().includes(q) ||
          (inv.irn?.toLowerCase().includes(q) ?? false)
        )
      }
      return true
    })
  }, [typeFilter, statusFilter, gstinFilter, search])

  const totalValue = filtered.reduce((s, i) => s + i.grandTotal, 0)
  const irnCount = filtered.filter((i) => i.status === "irn_generated").length
  const cancelledCount = filtered.filter((i) => i.status === "cancelled").length

  const handleCancel = async () => {
    setCancelLoading(true)
    await new Promise((r) => setTimeout(r, 1200))
    setCancelLoading(false)
    setCancelModal(null)
    success("Invoice Cancelled", `${cancelModal?.invoiceNumber} has been cancelled.`)
  }

  const columns = [
    {
      key: "invoiceNumber",
      title: "Invoice Number",
      sortable: true,
      render: (inv: Invoice) => (
        <Link href={`/business/invoices/${inv.id}`} className="font-medium text-blue-600 hover:text-blue-700 text-sm">
          {inv.invoiceNumber}
        </Link>
      ),
    },
    {
      key: "documentType",
      title: "Type",
      render: (inv: Invoice) => (
        <Badge variant="default" className="text-xs">{DOC_TYPE_LABELS[inv.documentType]}</Badge>
      ),
    },
    {
      key: "invoiceDate",
      title: "Date",
      sortable: true,
      render: (inv: Invoice) => <span className="text-sm text-gray-700">{inv.invoiceDate}</span>,
    },
    {
      key: "buyer",
      title: "Customer",
      sortable: true,
      render: (inv: Invoice) => (
        <div>
          <p className="text-sm font-medium text-gray-900 max-w-40 truncate">{inv.buyer.legalName}</p>
          {inv.buyer.gstin && <p className="text-xs font-mono text-gray-400">{inv.buyer.gstin}</p>}
        </div>
      ),
    },
    {
      key: "grandTotal",
      title: "Amount",
      sortable: true,
      render: (inv: Invoice) => (
        <span className="text-sm font-semibold text-gray-900">{formatCurrency(inv.grandTotal)}</span>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (inv: Invoice) => <InvoiceStatusBadge status={inv.status} />,
    },
    {
      key: "actions",
      title: "",
      render: (inv: Invoice) => (
        <div className="flex items-center gap-1.5">
          <Link href={`/business/invoices/${inv.id}`}>
            <Button size="xs" variant="ghost"><Eye className="w-3.5 h-3.5" /></Button>
          </Link>
          {inv.status === "irn_generated" && (
            <Button size="xs" variant="ghost"
              onClick={(e) => { e.stopPropagation(); setCancelModal(inv) }}>
              <XCircle className="w-3.5 h-3.5 text-red-400" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <BusinessLayout breadcrumbs={[{ label: "Dashboard", href: "/business/dashboard" }, { label: pageTitle }]}>
      <PageHeader
        title={pageTitle}
        subtitle={`All ${pageTitle.toLowerCase()} for ACME Technologies`}
        actions={
          <>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button size="sm" asChild>
              <Link href="/business/invoices/create">
                <Plus className="w-4 h-4" />
                Create Invoice
              </Link>
            </Button>
          </>
        }
      />

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total", value: filtered.length, color: "text-gray-900" },
          { label: "IRN Generated", value: irnCount, color: "text-green-700" },
          { label: "Cancelled", value: cancelledCount, color: "text-red-600" },
          { label: "Total Value", value: formatCurrency(totalValue), color: "text-gray-900" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search invoice number, customer, IRN…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "", label: "All Statuses" },
              { value: "draft", label: "Draft" },
              { value: "irn_generated", label: "IRN Generated" },
              { value: "cancelled", label: "Cancelled" },
              { value: "failed", label: "Failed" },
            ]}
          />
          <Select
            value={gstinFilter}
            onChange={(e) => setGstinFilter(e.target.value)}
            options={[
              { value: "", label: "All GSTINs" },
              { value: "27AABCU9603R1ZM", label: "27AABCU9603R1ZM — MH" },
            ]}
          />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No invoices found"
          description="Create your first invoice to get started, or adjust your filters."
          size="md"
          action={
            <Button asChild><Link href="/business/invoices/create"><Plus className="w-4 h-4" />Create Invoice</Link></Button>
          }
        />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {col.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5">
                        {col.render(inv)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancel IRN modal */}
      <Modal
        open={!!cancelModal}
        onClose={() => setCancelModal(null)}
        title="Cancel IRN"
        description={`Cancel ${cancelModal?.invoiceNumber}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCancelModal(null)}>Go Back</Button>
            <Button variant="danger" size="sm" onClick={handleCancel} loading={cancelLoading}>
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            <strong>Warning:</strong> IRN cancellation is permanent. This action cannot be undone.
            Cancellation is only allowed within 24 hours of IRN generation.
          </div>
          <Select
            label="Cancellation Reason"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            options={[
              { value: "1", label: "Duplicate" },
              { value: "2", label: "Data Entry Error" },
              { value: "3", label: "Order Cancelled" },
              { value: "4", label: "Others" },
            ]}
          />
          <Input label="Remarks (optional)" placeholder="Provide additional details…" />
        </div>
      </Modal>
    </BusinessLayout>
  )
}
