"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { formatCurrency } from "@/lib/utils"
import { FileText, Plus, RefreshCw, Search } from "lucide-react"

type InvoiceRow = {
  id: string
  invoice_number: string
  document_type: string
  invoice_date: string
  buyer_name: string
  buyer_gstin: string | null
  status: string
  taxable_value: number
  cgst: number
  sgst: number
  igst: number
  cess: number
  grand_total: number
}

const statusLabels: Record<string, string> = {
  DRAFT: "Draft",
  ISSUED: "Issued",
  IRN_PENDING: "IRN pending",
  IRN_GENERATED: "IRN generated",
  IRN_FAILED: "IRN failed",
  CANCELLED: "Cancelled",
}

export default function BusinessInvoicesPage() {
  const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace)
  const organizationId = activeWorkspace?.membership.organizationId
  const [invoices, setInvoices] = useState<InvoiceRow[]>([])
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadInvoices = async () => {
    if (!organizationId) return
    setLoading(true)
    setError("")
    try {
      const query = new URLSearchParams({ organizationId })
      if (status) query.set("status", status)
      if (search.trim()) query.set("q", search.trim())
      const result = await apiRequest<{ success: true; invoices: InvoiceRow[] }>(`/api/invoices?${query.toString()}`)
      setInvoices(result.invoices)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load invoices.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadInvoices() }, [organizationId, status, search])

  const totals = useMemo(() => ({
    count: invoices.length,
    taxable: invoices.reduce((sum, invoice) => sum + Number(invoice.taxable_value || 0), 0),
    value: invoices.reduce((sum, invoice) => sum + Number(invoice.grand_total || 0), 0),
  }), [invoices])

  return (
    <BusinessLayout breadcrumbs={[{ label: "Dashboard", href: "/business/dashboard" }, { label: "Invoices" }]}>
      <PageHeader
        title="Sales Invoices"
        subtitle="Invoices saved in your organization workspace."
        actions={<Link href="/business/invoices/create"><Button size="sm"><Plus className="mr-1 h-4 w-4" />Create Invoice</Button></Link>}
      />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-xs text-gray-500">Matching invoices</p><p className="mt-1 text-xl font-bold">{totals.count}</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-xs text-gray-500">Taxable value</p><p className="mt-1 text-xl font-bold">{formatCurrency(totals.taxable)}</p></div>
        <div className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-xs text-gray-500">Invoice value</p><p className="mt-1 text-xl font-bold">{formatCurrency(totals.value)}</p></div>
      </div>
      <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-[1fr_220px_auto]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search invoice number or buyer" className="pl-9" /></div>
        <Select value={status} onChange={(event) => setStatus(event.target.value)} options={[{value:"",label:"All statuses"},{value:"DRAFT",label:"Draft"},{value:"ISSUED",label:"Issued"},{value:"IRN_GENERATED",label:"IRN generated"},{value:"CANCELLED",label:"Cancelled"}]} />
        <Button variant="outline" onClick={() => void loadInvoices()} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh</Button>
      </div>
      {error && <Alert variant="error" className="mb-4">{error}</Alert>}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading ? <div className="p-10 text-center text-sm text-gray-500">Loading invoices from the server…</div> :
          invoices.length === 0 ? <div className="p-10 text-center"><FileText className="mx-auto h-8 w-8 text-gray-300" /><p className="mt-3 font-semibold text-gray-800">No invoices found</p><p className="mt-1 text-sm text-gray-500">Create your first draft invoice to get started.</p><Link href="/business/invoices/create"><Button className="mt-4"><Plus className="mr-1 h-4 w-4" />Create Invoice</Button></Link></div> :
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>{["Invoice","Date","Buyer","Type","Taxable value","Total","Status"].map((item)=><th key={item} className="px-4 py-3 font-semibold">{item}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{invoices.map((invoice)=><tr key={invoice.id} className="hover:bg-gray-50"><td className="px-4 py-3 font-medium text-blue-700"><Link href={`/business/invoices/${invoice.id}`}>{invoice.invoice_number}</Link></td><td className="px-4 py-3">{invoice.invoice_date}</td><td className="px-4 py-3"><p className="font-medium">{invoice.buyer_name}</p>{invoice.buyer_gstin && <p className="text-xs text-gray-400">{invoice.buyer_gstin}</p>}</td><td className="px-4 py-3">{invoice.document_type}</td><td className="px-4 py-3">{formatCurrency(invoice.taxable_value)}</td><td className="px-4 py-3 font-semibold">{formatCurrency(invoice.grand_total)}</td><td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{statusLabels[invoice.status] || invoice.status}</span></td></tr>)}</tbody></table></div>}
      </div>
      <p className="mt-3 text-xs text-gray-500">IRN generation and GSTN filing are separate government-gateway operations and are not implied by saving or issuing an invoice here.</p>
    </BusinessLayout>
  )
}
