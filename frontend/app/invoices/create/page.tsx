"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { mockGstins } from "@/lib/mock-data"
import {
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  QrCode,
  Copy,
  Printer,
  Sparkles,
  ArrowRight,
} from "lucide-react"

export default function CreateInvoicePage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [step, setStep] = useState(1)
  const [docDetails, setDocDetails] = useState({
    docType: "INV",
    invoiceNumber: "INV/2025/0099",
    invoiceDate: new Date().toISOString().slice(0, 10),
    transType: "B2B",
  })

  const [supplier, setSupplier] = useState({
    gstin: "27AABCU9603R1ZM",
    legalName: "ACME Technologies Private Limited",
    tradeName: "ACME Tech",
    address: "MIDC Industrial Estate, Andheri East",
    state: "Maharashtra",
    stateCode: "27",
    pincode: "400093",
  })

  const [buyer, setBuyer] = useState({
    gstin: "29AAFCD5862R1ZR",
    legalName: "Infosys Cloud Solutions Ltd",
    tradeName: "Infosys",
    address: "Electronic City Phase 1",
    state: "Karnataka",
    stateCode: "29",
    pincode: "560100",
    pos: "29",
  })

  const [items, setItems] = useState([
    {
      id: "1",
      description: "Enterprise Cloud ERP Integration SLA",
      hsn: "998313",
      qty: 1,
      unit: "NOS",
      rate: 100000,
      discount: 0,
      gstRate: 18,
    },
    {
      id: "2",
      description: "Dedicated SSL & HSM Payload Signing Module",
      hsn: "998314",
      qty: 2,
      unit: "NOS",
      rate: 15000,
      discount: 0,
      gstRate: 18,
    },
  ])

  const [generating, setGenerating] = useState(false)
  const [generatedIrnResult, setGeneratedIrnResult] = useState<{ irn: string; ackNo: string | number; ackDate: string } | null>(null)

  // Automatic tax computations
  const isInterState = supplier.stateCode !== buyer.pos
  const calculatedItems = items.map((item) => {
    const taxable = item.qty * item.rate - item.discount
    const gstTotal = (taxable * item.gstRate) / 100
    const igst = isInterState ? gstTotal : 0
    const cgst = isInterState ? 0 : gstTotal / 2
    const sgst = isInterState ? 0 : gstTotal / 2
    const total = taxable + gstTotal
    return { ...item, taxable, igst, cgst, sgst, total }
  })

  const totalTaxable = calculatedItems.reduce((acc, i) => acc + i.taxable, 0)
  const totalCgst = calculatedItems.reduce((acc, i) => acc + i.cgst, 0)
  const totalSgst = calculatedItems.reduce((acc, i) => acc + i.sgst, 0)
  const totalIgst = calculatedItems.reduce((acc, i) => acc + i.igst, 0)
  const grandTotal = totalTaxable + totalCgst + totalSgst + totalIgst

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        description: "New Billable Item / Service",
        hsn: "998319",
        qty: 1,
        unit: "NOS",
        rate: 5000,
        discount: 0,
        gstRate: 18,
      },
    ])
  }

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return
    setItems(items.filter((i) => i.id !== id))
  }

  const handleGenerateIRN = () => {
    setGenerating(true)
    setTimeout(() => {
      setGenerating(false)
      const mockResult = {
        ackNo: "18290192847192",
        ackDate: new Date().toISOString().replace("T", " ").slice(0, 19),
        irn: "3490b8f0923a1029384710293847102938471029384710293847102938471029",
        qrCode: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        status: "ACT",
      }
      setGeneratedIrnResult(mockResult)
      setStep(7)
      toast("success", "IRN Issued!", "Invoice digitally signed by Government NIC IRP portal.")
    }, 1200)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "E-Invoices", href: "/invoices" },
            { label: "Generate E-Invoice (IRN)" },
          ]}
        />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Generate E-Invoice & IRN</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Multi-step tax invoice builder with real-time GST computation and NIC IRP transmission.
            </p>
          </div>
        </div>

        {/* Stepper Header */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            {["Document", "Seller", "Buyer", "Items & Tax", "Totals", "Review", "IRN Issued"].map((label, idx) => {
              const num = idx + 1
              const isActive = step === num
              const isPast = step > num
              return (
                <div key={label} className="flex items-center">
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        isPast
                          ? "bg-emerald-600 text-white"
                          : isActive
                          ? "bg-blue-600 text-white ring-2 ring-blue-100"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {isPast ? <CheckCircle2 className="w-3.5 h-3.5" /> : num}
                    </div>
                    <span className={`font-semibold hidden md:inline ${isActive ? "text-blue-600" : "text-slate-500"}`}>
                      {label}
                    </span>
                  </div>
                  {idx < 6 && <div className={`h-0.5 w-3 md:w-8 mx-1.5 ${isPast ? "bg-emerald-600" : "bg-slate-200"}`} />}
                </div>
              )
            })}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          {/* STEP 1: DOCUMENT DETAILS */}
          {step === 1 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 1 — Document Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Document Type *</label>
                  <select
                    value={docDetails.docType}
                    onChange={(e) => setDocDetails({ ...docDetails, docType: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    <option value="INV">Tax Invoice (INV)</option>
                    <option value="CRN">Credit Note (CRN)</option>
                    <option value="DBN">Debit Note (DBN)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Invoice Number *</label>
                  <input
                    type="text"
                    required
                    value={docDetails.invoiceNumber}
                    onChange={(e) => setDocDetails({ ...docDetails, invoiceNumber: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Invoice Date *</label>
                  <input
                    type="date"
                    required
                    value={docDetails.invoiceDate}
                    onChange={(e) => setDocDetails({ ...docDetails, invoiceDate: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Transaction Category *</label>
                  <select
                    value={docDetails.transType}
                    onChange={(e) => setDocDetails({ ...docDetails, transType: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    <option value="B2B">Business to Business (B2B)</option>
                    <option value="SEZWP">SEZ with Payment of Tax</option>
                    <option value="SEZWOP">SEZ without Payment</option>
                    <option value="EXPWP">Export with Payment</option>
                    <option value="DEXP">Deemed Export</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button size="sm" className="bg-blue-600 text-white font-semibold px-5" onClick={() => setStep(2)}>
                  Next: Supplier Details <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: SUPPLIER */}
          {step === 2 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 2 — Supplier / Seller Entity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Supplier GSTIN *</label>
                  <input
                    type="text"
                    required
                    value={supplier.gstin}
                    onChange={(e) => setSupplier({ ...supplier, gstin: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 font-mono font-bold border rounded-lg uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Legal Trade Name *</label>
                  <input
                    type="text"
                    required
                    value={supplier.legalName}
                    onChange={(e) => setSupplier({ ...supplier, legalName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Registered Address *</label>
                  <input
                    type="text"
                    value={supplier.address}
                    onChange={(e) => setSupplier({ ...supplier, address: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">State Code</label>
                    <input
                      type="text"
                      value={supplier.stateCode}
                      onChange={(e) => setSupplier({ ...supplier, stateCode: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">PIN Code</label>
                    <input
                      type="text"
                      value={supplier.pincode}
                      onChange={(e) => setSupplier({ ...supplier, pincode: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>
              </div>
              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold px-5" onClick={() => setStep(3)}>
                  Next: Buyer Details <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: BUYER */}
          {step === 3 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 3 — Buyer / Customer Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Buyer GSTIN *</label>
                  <input
                    type="text"
                    required
                    value={buyer.gstin}
                    onChange={(e) => setBuyer({ ...buyer, gstin: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 font-mono font-bold border rounded-lg uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Buyer Legal Name *</label>
                  <input
                    type="text"
                    required
                    value={buyer.legalName}
                    onChange={(e) => setBuyer({ ...buyer, legalName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Buyer Address *</label>
                  <input
                    type="text"
                    value={buyer.address}
                    onChange={(e) => setBuyer({ ...buyer, address: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Place of Supply (POS) *</label>
                    <input
                      type="text"
                      value={buyer.pos}
                      onChange={(e) => setBuyer({ ...buyer, pos: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase mb-1">Buyer PIN Code</label>
                    <input
                      type="text"
                      value={buyer.pincode}
                      onChange={(e) => setBuyer({ ...buyer, pincode: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>
              </div>
              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(2)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold px-5" onClick={() => setStep(4)}>
                  Next: Line Items & Tax <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: LINE ITEMS */}
          {step === 4 && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Step 4 — Line Items & Tax Breakdown</h2>
                  <p className="text-slate-500">
                    {isInterState ? "Inter-State Transaction (IGST Applies)" : "Intra-State Transaction (CGST + SGST Applies)"}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={handleAddItem} className="h-7 text-xs">
                  <Plus className="w-3 h-3 mr-1" /> Add Item Row
                </Button>
              </div>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b text-slate-500 uppercase font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-3 w-24">HSN</th>
                      <th className="py-2.5 px-3 w-20">Qty</th>
                      <th className="py-2.5 px-3 w-28">Rate (₹)</th>
                      <th className="py-2.5 px-3 w-24">GST %</th>
                      <th className="py-2.5 px-3 text-right">Total (₹)</th>
                      <th className="py-2.5 px-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {items.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => {
                              const newItems = [...items]
                              newItems[idx].description = e.target.value
                              setItems(newItems)
                            }}
                            className="w-full p-1 border rounded text-xs"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={item.hsn}
                            onChange={(e) => {
                              const newItems = [...items]
                              newItems[idx].hsn = e.target.value
                              setItems(newItems)
                            }}
                            className="w-full p-1 border rounded font-mono text-xs"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => {
                              const newItems = [...items]
                              newItems[idx].qty = Number(e.target.value) || 1
                              setItems(newItems)
                            }}
                            className="w-full p-1 border rounded text-xs"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            value={item.rate}
                            onChange={(e) => {
                              const newItems = [...items]
                              newItems[idx].rate = Number(e.target.value) || 0
                              setItems(newItems)
                            }}
                            className="w-full p-1 border rounded text-xs"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <select
                            value={item.gstRate}
                            onChange={(e) => {
                              const newItems = [...items]
                              newItems[idx].gstRate = Number(e.target.value)
                              setItems(newItems)
                            }}
                            className="w-full p-1 border rounded bg-white text-xs"
                          >
                            <option value={0}>0%</option>
                            <option value={5}>5%</option>
                            <option value={12}>12%</option>
                            <option value={18}>18%</option>
                            <option value={28}>28%</option>
                          </select>
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-slate-800">
                          ₹{((item.qty * item.rate) * (1 + item.gstRate / 100)).toLocaleString("en-IN")}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <button onClick={() => handleRemoveItem(item.id)} className="text-slate-400 hover:text-red-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(3)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold px-5" onClick={() => setStep(5)}>
                  Next: Computed Totals <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 5: TOTALS */}
          {step === 5 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 5 — Tax Summary & Valuation Details</h2>
              <div className="bg-slate-50 border rounded-xl p-5 divide-y space-y-2">
                <div className="py-1.5 flex justify-between text-slate-600">
                  <span>Total Assessable Taxable Value:</span>
                  <span className="font-semibold text-slate-900">₹{totalTaxable.toLocaleString("en-IN")}</span>
                </div>
                {isInterState ? (
                  <div className="py-1.5 flex justify-between text-slate-600">
                    <span>Integrated GST (IGST):</span>
                    <span className="font-semibold text-blue-600">₹{totalIgst.toLocaleString("en-IN")}</span>
                  </div>
                ) : (
                  <>
                    <div className="py-1.5 flex justify-between text-slate-600">
                      <span>Central GST (CGST):</span>
                      <span className="font-semibold text-blue-600">₹{totalCgst.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="py-1.5 flex justify-between text-slate-600">
                      <span>State GST (SGST):</span>
                      <span className="font-semibold text-blue-600">₹{totalSgst.toLocaleString("en-IN")}</span>
                    </div>
                  </>
                )}
                <div className="py-2 flex justify-between text-base font-bold text-slate-900 pt-3">
                  <span>Grand Total (Invoice Value):</span>
                  <span className="text-blue-700">₹{grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(4)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold px-5" onClick={() => setStep(6)}>
                  Review Invoice <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 6: REVIEW */}
          {step === 6 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 6 — Final Review Before NIC Signing</h2>
              <div className="border rounded-xl p-5 bg-slate-50 space-y-3">
                <div className="flex justify-between border-b pb-2">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Invoice Number:</span>
                    <span className="font-bold font-mono text-sm text-blue-600">{docDetails.invoiceNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Dated:</span>
                    <span className="font-medium text-slate-800">{docDetails.invoiceDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Invoice Value:</span>
                    <span className="font-bold text-sm text-slate-900">₹{grandTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-semibold text-slate-800 block">Seller:</span>
                    <p className="text-slate-600">{supplier.legalName}</p>
                    <p className="font-mono text-blue-600 font-bold">{supplier.gstin}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800 block">Buyer:</span>
                    <p className="text-slate-600">{buyer.legalName}</p>
                    <p className="font-mono text-blue-600 font-bold">{buyer.gstin}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(5)}>Back</Button>
                <Button
                  size="sm"
                  disabled={generating}
                  onClick={handleGenerateIRN}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 flex items-center gap-1.5"
                >
                  {generating ? (
                    "Signing with NIC IRP Gateway..."
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Generate Legal IRN
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* STEP 7: SUCCESSFUL RESULT */}
          {step === 7 && generatedIrnResult && (
            <div className="space-y-6 text-xs text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">IRN Successfully Registered!</h2>
                <p className="text-slate-500 mt-1">Invoice registered on Government NIC IRP portal.</p>
              </div>

              <div className="p-5 bg-slate-50 border rounded-2xl max-w-lg mx-auto text-left space-y-3 font-mono">
                <div>
                  <span className="text-slate-400 text-[11px] block">Invoice Reference Number (IRN):</span>
                  <p className="font-bold text-xs text-blue-600 break-all">{generatedIrnResult.irn}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Ack Number:</span>
                    <span className="font-semibold text-slate-800">{generatedIrnResult.ackNo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Ack Date & Time:</span>
                    <span className="font-semibold text-slate-800">{generatedIrnResult.ackDate}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <Link href="/invoices">
                  <Button variant="outline" size="sm">
                    Return to Invoices List
                  </Button>
                </Link>
                <Link href="/invoices/1">
                  <Button size="sm" className="bg-blue-600 text-white font-semibold">
                    View Complete Signed Tax Invoice →
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
