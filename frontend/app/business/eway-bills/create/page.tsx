"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { StepProgress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/toast"
import { simulateEWBGeneration } from "@/lib/mock/business"
import { MOCK_INVOICES, MOCK_GSTINS } from "@/lib/mock/business"
import { formatCurrency } from "@/lib/utils"
import { CheckCircle, ChevronLeft, ChevronRight, Truck } from "lucide-react"

const steps = [{ label: "Invoice" }, { label: "Transport" }, { label: "Review" }]

const TRANSPORT_MODES = [
  { value: "1", label: "Road" }, { value: "2", label: "Rail" },
  { value: "3", label: "Air" }, { value: "4", label: "Ship" },
]
const INDIAN_STATES = [
  { value: "27", label: "Maharashtra" }, { value: "29", label: "Karnataka" },
  { value: "07", label: "Delhi" }, { value: "24", label: "Gujarat" },
  { value: "33", label: "Tamil Nadu" }, { value: "09", label: "Uttar Pradesh" },
]

export default function CreateEWayBillPage() {
  const router = useRouter()
  const { success, error: toastError } = useToast()
  const [step, setStep] = useState(0)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("")
  const [transportMode, setTransportMode] = useState("1")
  const [transporterName, setTransporterName] = useState("")
  const [vehicleNumber, setVehicleNumber] = useState("")
  const [distance, setDistance] = useState("")
  const [toState, setToState] = useState("")
  const [toAddress, setToAddress] = useState("")
  const [toPincode, setToPincode] = useState("")
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState<{ ewbNumber: string; validUntil: string } | null>(null)

  const irnInvoices = MOCK_INVOICES.filter((i) => i.status === "irn_generated" || i.irn)
  const selectedInvoice = irnInvoices.find((i) => i.id === selectedInvoiceId)

  const handleGenerate = async () => {
    setGenerating(true)
    const res = await simulateEWBGeneration({})
    setGenerating(false)
    if (res.success && res.ewbNumber && res.validUntil) {
      setResult({ ewbNumber: res.ewbNumber, validUntil: res.validUntil })
    } else {
      toastError("Generation Failed", res.error ?? "Please try again.")
    }
  }

  if (result) {
    return (
      <BusinessLayout breadcrumbs={[{ label: "Dashboard", href: "/business/dashboard" }, { label: "E-Way Bills", href: "/business/eway-bills" }, { label: "Generated" }]}>
        <div className="max-w-lg mx-auto">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center space-y-5">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">E-Way Bill Generated</h2>
              <p className="text-xs text-gray-400 mt-1">Simulated response — not a real government submission</p>
            </div>
            <div className="text-left p-5 bg-gray-50 rounded-xl space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">EWB Number</span><span className="font-mono font-bold">{result.ewbNumber}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Valid Until</span><span className="font-medium">{result.validUntil.slice(0, 10)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Vehicle</span><span>{vehicleNumber}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Distance</span><span>{distance} km</span></div>
            </div>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" asChild><Link href="/business/eway-bills">View All EWBs</Link></Button>
              <Button onClick={() => { setResult(null); setStep(0); setSelectedInvoiceId("") }}>Generate Another</Button>
            </div>
          </div>
        </div>
      </BusinessLayout>
    )
  }

  return (
    <BusinessLayout breadcrumbs={[{ label: "Dashboard", href: "/business/dashboard" }, { label: "E-Way Bills", href: "/business/eway-bills" }, { label: "Generate" }]}>
      <PageHeader title="Generate E-Way Bill" subtitle="Create an e-way bill for goods movement" />
      <div className="max-w-xl">
        <div className="mb-8"><StepProgress steps={steps} current={step} /></div>
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">

          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900 mb-1">Select Invoice</h2>
                <p className="text-sm text-gray-500">Select an invoice with an IRN to generate the e-way bill.</p>
              </div>
              {irnInvoices.length === 0 ? (
                <Alert variant="warning">No invoices with IRN found. <Link href="/business/invoices/create" className="underline">Create an invoice first.</Link></Alert>
              ) : (
                <div className="space-y-2">
                  {irnInvoices.map((inv) => (
                    <button key={inv.id} onClick={() => setSelectedInvoiceId(inv.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selectedInvoiceId === inv.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                      <div className="flex justify-between">
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{inv.invoiceNumber}</p>
                          <p className="text-xs text-gray-500">{inv.buyer.legalName} · {inv.invoiceDate}</p>
                        </div>
                        <span className="font-bold text-gray-900">{formatCurrency(inv.grandTotal)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <Button onClick={() => setStep(1)} disabled={!selectedInvoiceId} iconRight={<ChevronRight className="w-4 h-4" />}>
                Continue
              </Button>
            </div>
          )}

          {step === 1 && selectedInvoice && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Transport Details</h2>
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm">
                <span className="font-medium">Invoice:</span> {selectedInvoice.invoiceNumber} · {formatCurrency(selectedInvoice.grandTotal)}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Select label="Transport Mode *" value={transportMode} onChange={(e) => setTransportMode(e.target.value)} options={TRANSPORT_MODES} />
                <Input label="Distance (km) *" type="number" value={distance} onChange={(e) => setDistance(e.target.value)} placeholder="980" required />
                <Input label="Transporter Name" value={transporterName} onChange={(e) => setTransporterName(e.target.value)} placeholder="Express Cargo Ltd" />
                <Input label="Vehicle Number *" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())} placeholder="MH02AB1234" required />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-3">Consignee Address</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Input label="Delivery Address *" value={toAddress} onChange={(e) => setToAddress(e.target.value)} required />
                  </div>
                  <Select label="Delivery State *" value={toState} onChange={(e) => setToState(e.target.value)}
                    options={[{ value: "", label: "Select state" }, ...INDIAN_STATES]} />
                  <Input label="Pincode *" value={toPincode} onChange={(e) => setToPincode(e.target.value)} required />
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(0)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => setStep(2)} disabled={!vehicleNumber || !distance} iconRight={<ChevronRight className="w-4 h-4" />}>Review</Button>
              </div>
            </div>
          )}

          {step === 2 && selectedInvoice && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-gray-900">Review & Generate</h2>
              <div className="p-5 bg-gray-50 rounded-xl space-y-3 text-sm">
                {[
                  { label: "Invoice", value: selectedInvoice.invoiceNumber },
                  { label: "Total Value", value: formatCurrency(selectedInvoice.grandTotal) },
                  { label: "From", value: selectedInvoice.fromName },
                  { label: "To", value: selectedInvoice.buyer.legalName },
                  { label: "Transport Mode", value: TRANSPORT_MODES.find((m) => m.value === transportMode)?.label },
                  { label: "Vehicle", value: vehicleNumber },
                  { label: "Distance", value: `${distance} km` },
                ].map((r) => (
                  <div key={r.label} className="flex justify-between">
                    <span className="text-gray-500">{r.label}</span>
                    <span className="font-medium text-gray-900">{r.value}</span>
                  </div>
                ))}
              </div>
              <Alert variant="info">Generating an E-Way Bill is simulated in this demo. No actual e-way bill will be submitted to the government portal.</Alert>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={handleGenerate} loading={generating}>
                  <Truck className="w-4 h-4" />
                  {generating ? "Generating…" : "Generate E-Way Bill"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </BusinessLayout>
  )
}
