"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { StepProgress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/toast"
import { simulateIRNGeneration, simulateGSTINFetch } from "@/lib/mock/business"
import { MOCK_GSTINS } from "@/lib/mock/business"
import { formatCurrency } from "@/lib/utils"
import { InvoiceItem, Party } from "@/types/business"
import { Badge } from "@/components/ui/badge"
import {
  Plus, Trash2, ChevronLeft, ChevronRight,
  CheckCircle, Copy, Download, AlertTriangle, Loader2,
} from "lucide-react"

const GST_RATES = [
  { value: "0", label: "0%" }, { value: "5", label: "5%" },
  { value: "12", label: "12%" }, { value: "18", label: "18%" },
  { value: "28", label: "28%" },
]
const UNITS = [
  { value: "NOS", label: "Numbers (NOS)" }, { value: "KGS", label: "Kilograms (KGS)" },
  { value: "LTR", label: "Litres (LTR)" }, { value: "MTR", label: "Metres (MTR)" },
  { value: "MON", label: "Months (MON)" }, { value: "YR", label: "Year (YR)" },
  { value: "OTH", label: "Others (OTH)" },
]
const INDIAN_STATES = [
  { value: "27", label: "Maharashtra" }, { value: "29", label: "Karnataka" },
  { value: "07", label: "Delhi" }, { value: "24", label: "Gujarat" },
  { value: "33", label: "Tamil Nadu" }, { value: "09", label: "Uttar Pradesh" },
  { value: "19", label: "West Bengal" }, { value: "36", label: "Telangana" },
  { value: "08", label: "Rajasthan" }, { value: "06", label: "Haryana" },
]

const steps = [
  { label: "Invoice Details" },
  { label: "Items & Tax" },
  { label: "Review" },
]

function newItem(id: string): InvoiceItem {
  return {
    id, description: "", hsnSac: "", quantity: 1, unit: "NOS",
    unitPrice: 0, discount: 0, taxableAmount: 0,
    gstRate: 18, cgst: 0, sgst: 0, igst: 0, cess: 0, total: 0,
  }
}

function recalcItem(item: InvoiceItem, intraState: boolean): InvoiceItem {
  const taxable = +(item.quantity * item.unitPrice * (1 - item.discount / 100)).toFixed(2)
  const taxAmt = +(taxable * item.gstRate / 100).toFixed(2)
  const half = +(taxAmt / 2).toFixed(2)
  return {
    ...item, taxableAmount: taxable,
    cgst: intraState ? half : 0,
    sgst: intraState ? half : 0,
    igst: intraState ? 0 : taxAmt,
    total: +(taxable + taxAmt).toFixed(2),
  }
}

export default function CreateInvoicePage() {
  const router = useRouter()
  const { success, error: toastError } = useToast()
  const [step, setStep] = useState(0)

  // Step 1 — Invoice details
  const [docType, setDocType] = useState("INV")
  const [invNumber, setInvNumber] = useState("ACME/2024/INV/NEW")
  const [invDate, setInvDate] = useState("2024-01-15")
  const [fromGstinId, setFromGstinId] = useState("gstin_001")
  const [buyerGstin, setBuyerGstin] = useState("")
  const [fetchingBuyer, setFetchingBuyer] = useState(false)
  const [buyer, setBuyer] = useState<Partial<Party>>({})
  const [buyerFetched, setBuyerFetched] = useState(false)

  // Step 2 — Items
  const [items, setItems] = useState<InvoiceItem[]>([newItem("1")])

  // Step 3 — submit
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ irn: string; ackNo: string; ackDate: string } | null>(null)
  const [submitError, setSubmitError] = useState("")

  const fromGstin = MOCK_GSTINS.find((g) => g.id === fromGstinId)
  const intraState = fromGstin?.stateCode === (buyer.stateCode ?? "00")

  const totals = items.reduce(
    (acc, item) => {
      const r = recalcItem(item, intraState)
      return {
        taxable: acc.taxable + r.taxableAmount,
        cgst: acc.cgst + r.cgst, sgst: acc.sgst + r.sgst,
        igst: acc.igst + r.igst, total: acc.total + r.total,
      }
    },
    { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 }
  )

  const handleFetchBuyer = async () => {
    if (buyerGstin.length !== 15) return
    setFetchingBuyer(true)
    const res = await simulateGSTINFetch(buyerGstin)
    setFetchingBuyer(false)
    if (res.found && res.data) {
      setBuyer({
        gstin: buyerGstin,
        legalName: res.data.legalName ?? "",
        tradeName: res.data.tradeName ?? "",
        state: res.data.state ?? "",
        stateCode: res.data.stateCode ?? "",
        address: "", city: "", pincode: "",
      })
      setBuyerFetched(true)
    }
  }

  const updateItem = (idx: number, field: keyof InvoiceItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item
        const updated = { ...item, [field]: field === "gstRate" ? Number(value) as InvoiceItem["gstRate"] : (typeof item[field] === "number" ? Number(value) : value) }
        return recalcItem(updated, intraState)
      })
    )
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setSubmitError("")
    const res = await simulateIRNGeneration("new_invoice")
    setSubmitting(false)
    if (res.success && res.irn && res.ackNo && res.ackDate) {
      setResult({ irn: res.irn, ackNo: res.ackNo, ackDate: res.ackDate })
    } else {
      setSubmitError(res.error ?? "IRN generation failed. Please try again.")
    }
  }

  // ── SUCCESS SCREEN ─────────────────────────────────────────────────────────
  if (result) {
    return (
      <BusinessLayout breadcrumbs={[
        { label: "Dashboard", href: "/business/dashboard" },
        { label: "Sales Invoices", href: "/business/invoices" },
        { label: "Invoice Created" },
      ]}>
        <div className="max-w-2xl mx-auto">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Invoice Generated Successfully</h2>
            <p className="text-sm text-gray-500 mb-6">
              IRN has been generated and registered with the government portal.
              <br />
              <span className="text-xs text-gray-400">
                Note: This is a simulated response for demonstration. No actual GST submission was made.
              </span>
            </p>

            <div className="text-left space-y-3 bg-gray-50 rounded-xl p-5 mb-6">
              <div>
                <p className="text-xs text-gray-500">Invoice Number</p>
                <p className="text-sm font-semibold text-gray-900">{invNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">IRN</p>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-mono text-gray-700 break-all">{result.irn}</p>
                  <button onClick={() => navigator.clipboard.writeText(result.irn)}
                    className="shrink-0 p-1 hover:bg-gray-200 rounded">
                    <Copy className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Acknowledgement No.</p>
                  <p className="text-sm font-medium text-gray-900">{result.ackNo}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Acknowledgement Date</p>
                  <p className="text-sm font-medium text-gray-900">{result.ackDate.slice(0, 10)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500">Grand Total</p>
                <p className="text-lg font-bold text-gray-900">{formatCurrency(totals.total)}</p>
              </div>
            </div>

            {/* QR placeholder */}
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 mb-6 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-lg mx-auto mb-2 flex items-center justify-center">
                <span className="text-xs text-gray-400 text-center">Signed QR Code<br/>(placeholder)</span>
              </div>
              <p className="text-xs text-gray-400">QR code will be embedded in the signed PDF</p>
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
              <Button size="sm" onClick={() => router.push("/business/invoices/create")}>
                Create Another
              </Button>
              <Button variant="ghost" size="sm" onClick={() => router.push("/business/invoices")}>
                View All Invoices
              </Button>
            </div>
          </div>
        </div>
      </BusinessLayout>
    )
  }

  // ── WIZARD ─────────────────────────────────────────────────────────────────
  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "Sales Invoices", href: "/business/invoices" },
      { label: "Create Invoice" },
    ]}>
      <PageHeader title="Create Invoice" subtitle="All fields marked * are required" />

      <div className="mb-8">
        <StepProgress steps={steps} current={step} />
      </div>

      <div className="max-w-4xl">
        {/* ── STEP 0: Invoice Details ─────────────────────────────────── */}
        {step === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-6">
            <h2 className="text-base font-semibold text-gray-900">Invoice Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select label="Document Type" value={docType} onChange={(e) => setDocType(e.target.value)}
                options={[
                  { value: "INV", label: "Tax Invoice" },
                  { value: "CRN", label: "Credit Note" },
                  { value: "DBN", label: "Debit Note" },
                  { value: "BIL", label: "Bill of Supply" },
                ]} />
              <Input label="Invoice Number *" value={invNumber} onChange={(e) => setInvNumber(e.target.value)} required />
              <Input label="Invoice Date *" type="date" value={invDate} onChange={(e) => setInvDate(e.target.value)} required />
            </div>

            <Select
              label="From GSTIN (Supplier) *"
              value={fromGstinId}
              onChange={(e) => setFromGstinId(e.target.value)}
              options={MOCK_GSTINS.map((g) => ({ value: g.id, label: `${g.gstin} — ${g.tradeName}` }))}
            />

            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Buyer Details</h3>
              <div className="flex gap-3 mb-4">
                <div className="flex-1">
                  <Input
                    label="Buyer GSTIN *"
                    value={buyerGstin}
                    onChange={(e) => { setBuyerGstin(e.target.value.toUpperCase()); setBuyerFetched(false) }}
                    placeholder="29AAFCD5862R1ZR"
                    hint="Enter buyer's 15-character GSTIN"
                  />
                </div>
                <div className="mt-7">
                  <Button variant="outline" onClick={handleFetchBuyer} loading={fetchingBuyer}
                    disabled={buyerGstin.length !== 15}>
                    Fetch Details
                  </Button>
                </div>
              </div>

              {buyerFetched && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-900">Buyer verified</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-gray-500">Legal Name: </span><span className="font-medium">{buyer.legalName}</span></div>
                    <div><span className="text-gray-500">State: </span><span className="font-medium">{buyer.state}</span></div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Buyer Name *" value={buyer.legalName ?? ""} onChange={(e) => setBuyer({ ...buyer, legalName: e.target.value })} placeholder="Company name" required />
                <Input label="Buyer Address *" value={buyer.address ?? ""} onChange={(e) => setBuyer({ ...buyer, address: e.target.value })} placeholder="Street address" required />
                <Input label="City *" value={buyer.city ?? ""} onChange={(e) => setBuyer({ ...buyer, city: e.target.value })} required />
                <Select label="Place of Supply (State) *" value={buyer.stateCode ?? ""}
                  onChange={(e) => {
                    const state = INDIAN_STATES.find((s) => s.value === e.target.value)
                    setBuyer({ ...buyer, stateCode: e.target.value, state: state?.label ?? "" })
                  }}
                  options={[{ value: "", label: "Select state" }, ...INDIAN_STATES]} />
                <Input label="Pincode *" value={buyer.pincode ?? ""} onChange={(e) => setBuyer({ ...buyer, pincode: e.target.value })} />
                <Input label="Buyer Email" type="email" value={buyer.email ?? ""} onChange={(e) => setBuyer({ ...buyer, email: e.target.value })} />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                onClick={() => setStep(1)}
                disabled={!invNumber || !invDate || !fromGstinId || !buyer.legalName}
                iconRight={<ChevronRight className="w-4 h-4" />}
              >
                Next: Add Items
              </Button>
            </div>
          </div>
        )}

        {/* ── STEP 1: Items & Tax ────────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900">Items & Services</h2>
                <div className="flex items-center gap-2">
                  {intraState ? (
                    <Badge variant="info">Intra-state (CGST + SGST)</Badge>
                  ) : (
                    <Badge variant="warning">Inter-state (IGST)</Badge>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {["Description *", "HSN/SAC", "Qty", "Unit", "Rate (₹)", "Disc%", "GST%", "Taxable", "Tax", "Total", ""].map((h) => (
                        <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {items.map((item, idx) => {
                      const r = recalcItem(item, intraState)
                      return (
                        <tr key={item.id} className="align-top">
                          <td className="px-3 py-2.5 min-w-40">
                            <Input value={item.description} onChange={(e) => updateItem(idx, "description", e.target.value)} placeholder="Service / product" />
                          </td>
                          <td className="px-3 py-2.5 w-24">
                            <Input value={item.hsnSac} onChange={(e) => updateItem(idx, "hsnSac", e.target.value)} placeholder="998313" />
                          </td>
                          <td className="px-3 py-2.5 w-20">
                            <Input type="number" value={item.quantity} onChange={(e) => updateItem(idx, "quantity", e.target.value)} min={0} />
                          </td>
                          <td className="px-3 py-2.5 w-28">
                            <select value={item.unit} onChange={(e) => updateItem(idx, "unit", e.target.value)}
                              className="w-full h-10 rounded-lg border border-gray-200 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                              {UNITS.map((u) => <option key={u.value} value={u.value}>{u.value}</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-2.5 w-28">
                            <Input type="number" value={item.unitPrice} onChange={(e) => updateItem(idx, "unitPrice", e.target.value)} min={0} />
                          </td>
                          <td className="px-3 py-2.5 w-20">
                            <Input type="number" value={item.discount} onChange={(e) => updateItem(idx, "discount", e.target.value)} min={0} max={100} />
                          </td>
                          <td className="px-3 py-2.5 w-24">
                            <select value={r.gstRate} onChange={(e) => updateItem(idx, "gstRate", e.target.value)}
                              className="w-full h-10 rounded-lg border border-gray-200 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                              {GST_RATES.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-2.5 w-28 text-right font-medium text-gray-700">{formatCurrency(r.taxableAmount)}</td>
                          <td className="px-3 py-2.5 w-28 text-right text-gray-700">
                            {intraState
                              ? <span className="text-xs">{formatCurrency(r.cgst)}<br/>+{formatCurrency(r.sgst)}</span>
                              : formatCurrency(r.igst)}
                          </td>
                          <td className="px-3 py-2.5 w-28 text-right font-semibold text-gray-900">{formatCurrency(r.total)}</td>
                          <td className="px-3 py-2.5">
                            {items.length > 1 && (
                              <button onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-6 py-4 border-t border-gray-100">
                <Button variant="outline" size="sm"
                  onClick={() => setItems((p) => [...p, newItem(String(p.length + 1))])}>
                  <Plus className="w-4 h-4" />
                  Add Item
                </Button>
              </div>
            </div>

            {/* Tax summary */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Tax Summary</h3>
              <div className="max-w-xs ml-auto space-y-2 text-sm">
                <div className="flex justify-between text-gray-600"><span>Taxable Amount</span><span className="font-medium">{formatCurrency(totals.taxable)}</span></div>
                {intraState ? (
                  <>
                    <div className="flex justify-between text-gray-600"><span>CGST</span><span>{formatCurrency(totals.cgst)}</span></div>
                    <div className="flex justify-between text-gray-600"><span>SGST</span><span>{formatCurrency(totals.sgst)}</span></div>
                  </>
                ) : (
                  <div className="flex justify-between text-gray-600"><span>IGST</span><span>{formatCurrency(totals.igst)}</span></div>
                )}
                <div className="flex justify-between text-gray-900 font-bold text-base border-t pt-2 mt-2">
                  <span>Grand Total</span><span>{formatCurrency(totals.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(0)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
              <Button onClick={() => setStep(2)} disabled={items.some((i) => !i.description)} iconRight={<ChevronRight className="w-4 h-4" />}>
                Review Invoice
              </Button>
            </div>
          </div>
        )}

        {/* ── STEP 2: Review ─────────────────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-5">Review Invoice</h2>

              <Alert variant="warning" className="mb-5">
                <strong>Important:</strong> Generating an IRN is a one-way action. The invoice cannot be edited after submission.
                Cancellation is only allowed within 24 hours.<br/>
                <span className="text-xs">This is a simulated demo — no actual government submission will occur.</span>
              </Alert>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-3">Supplier</p>
                  <p className="font-semibold text-gray-900">{fromGstin?.tradeName}</p>
                  <p className="text-sm text-gray-600 font-mono">{fromGstin?.gstin}</p>
                  <p className="text-sm text-gray-600">{fromGstin?.state}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-3">Buyer</p>
                  <p className="font-semibold text-gray-900">{buyer.legalName}</p>
                  {buyer.gstin && <p className="text-sm text-gray-600 font-mono">{buyer.gstin}</p>}
                  <p className="text-sm text-gray-600">{buyer.state}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 p-4 border border-gray-200 rounded-xl mb-5 text-sm">
                <div><p className="text-gray-500">Invoice No.</p><p className="font-semibold">{invNumber}</p></div>
                <div><p className="text-gray-500">Date</p><p className="font-semibold">{invDate}</p></div>
                <div><p className="text-gray-500">Grand Total</p><p className="font-bold text-blue-700 text-base">{formatCurrency(totals.total)}</p></div>
              </div>

              {/* Items preview */}
              <table className="w-full text-sm mb-5">
                <thead className="bg-gray-50">
                  <tr>
                    {["Item", "Qty", "Rate", "GST%", "Total"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map((item) => {
                    const r = recalcItem(item, intraState)
                    return (
                      <tr key={item.id}>
                        <td className="px-3 py-2.5">{item.description || "—"}</td>
                        <td className="px-3 py-2.5">{item.quantity} {item.unit}</td>
                        <td className="px-3 py-2.5">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-3 py-2.5">{item.gstRate}%</td>
                        <td className="px-3 py-2.5 font-semibold">{formatCurrency(r.total)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {submitError && (
                <Alert variant="error" className="mb-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    {submitError}
                  </div>
                </Alert>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => router.push("/business/invoices")}>Save as Draft</Button>
                  <Button onClick={handleSubmit} loading={submitting}>
                    {submitting ? "Generating IRN…" : "Generate IRN & Submit"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </BusinessLayout>
  )
}
