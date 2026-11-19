"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { mockInvoices } from "@/lib/mock-data"
import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react"

export default function CancelIRNPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const invoice = mockInvoices.find((i) => i.id === id) || mockInvoices[0]
  const [reason, setReason] = useState("1")
  const [remarks, setRemarks] = useState("")
  const [loading, setLoading] = useState(false)

  const handleCancel = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast("success", "IRN Cancelled", `Government cancellation recorded for ${invoice.invoiceNumber}.`)
      router.push("/invoices")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "Invoices", href: "/invoices" },
            { label: invoice.invoiceNumber, href: `/invoices/${invoice.id}` },
            { label: "Cancel IRN" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Cancel Registered IRN</h1>
              <p className="text-xs text-slate-500">Invoice #{invoice.invoiceNumber} · Target GSTIN: {invoice.gstin}</p>
            </div>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 mb-6">
            <p className="font-bold">Government NIC Rule:</p>
            <p className="mt-0.5">
              Cancellation is permitted only within 24 hours of generation. Once cancelled, the same document number cannot be re-uploaded.
            </p>
          </div>

          <form onSubmit={handleCancel} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Cancellation Reason *</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              >
                <option value="1">1 — Duplicate Entry</option>
                <option value="2">2 — Data Entry Error</option>
                <option value="3">3 — Order Cancelled by Customer</option>
                <option value="4">4 — Other</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Audit Remarks *</label>
              <textarea
                rows={4}
                required
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Explain reason for cancellation..."
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div className="pt-4 border-t flex justify-between">
              <Link href={`/invoices/${invoice.id}`}>
                <Button variant="outline" size="sm">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading} variant="danger" size="sm" className="font-semibold px-5">
                {loading ? "Cancelling with NIC..." : "Confirm IRN Cancellation"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
