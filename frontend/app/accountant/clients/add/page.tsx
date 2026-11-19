"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { StepProgress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/toast"

const steps = [
  { label: "Client Info" },
  { label: "GSTIN" },
  { label: "Billing Model" },
  { label: "Delegation" },
]

const INDIAN_STATES = [
  { value: "27", label: "Maharashtra" }, { value: "29", label: "Karnataka" },
  { value: "07", label: "Delhi" }, { value: "24", label: "Gujarat" },
  { value: "33", label: "Tamil Nadu" }, { value: "09", label: "Uttar Pradesh" },
  { value: "19", label: "West Bengal" }, { value: "36", label: "Telangana" },
]

export default function AddClientPage() {
  const router = useRouter()
  const { success } = useToast()
  const [step, setStep] = useState(0)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const [clientName, setClientName] = useState("")
  const [contactName, setContactName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [contactMobile, setContactMobile] = useState("")
  const [state, setState] = useState("")
  const [gstin, setGstin] = useState("")
  const [billingModel, setBillingModel] = useState<"accountant_pays" | "client_pays">("accountant_pays")

  const handleSend = async () => {
    setSending(true)
    await new Promise((r) => setTimeout(r, 1200))
    setSending(false)
    setSent(true)
  }

  if (sent) {
    return (
      <AccountantLayout breadcrumbs={[
        { label: "Dashboard", href: "/accountant/dashboard" },
        { label: "Clients", href: "/accountant/clients" },
        { label: "Invitation Sent" },
      ]}>
        <div className="max-w-lg mx-auto">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center space-y-5">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Delegation Request Sent</h2>
              <p className="text-sm text-gray-500 mt-1">An invitation has been sent to <strong>{contactEmail}</strong></p>
            </div>
            <Alert variant="info">
              The business owner at <strong>{clientName}</strong> will receive an email to approve your access.
              Once approved, the client will appear in your active client list.
            </Alert>
            <Alert variant="warning">
              This is a simulated invitation. No real email is sent. In production, the business owner will receive a notification to approve or reject.
            </Alert>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" asChild>
                <Link href="/accountant/clients">Back to Clients</Link>
              </Button>
              <Button asChild>
                <Link href="/accountant/dashboard">Go to Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </AccountantLayout>
    )
  }

  return (
    <AccountantLayout breadcrumbs={[
      { label: "Dashboard", href: "/accountant/dashboard" },
      { label: "Clients", href: "/accountant/clients" },
      { label: "Add Client" },
    ]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Client</h1>
        <p className="text-sm text-gray-500 mt-0.5">Onboard a new client business to your firm</p>
      </div>

      <div className="mb-8 overflow-x-auto pb-2">
        <StepProgress steps={steps} current={step} />
      </div>

      <div className="max-w-xl">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-5">

          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Client Information</h2>
              <Input label="Client Company Name *" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="ACME Technologies Pvt Ltd" required />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Contact Name *" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Priya Sharma" required />
                <Input label="Contact Email *" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="priya@company.com" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Contact Mobile" value={contactMobile} onChange={(e) => setContactMobile(e.target.value)} placeholder="9876543210" />
                <Select label="State *" value={state} onChange={(e) => setState(e.target.value)} options={[{ value: "", label: "Select state" }, ...INDIAN_STATES]} />
              </div>
              <Button onClick={() => setStep(1)} disabled={!clientName || !contactEmail} className="w-full">Continue to GSTIN</Button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Client GSTIN</h2>
              <p className="text-sm text-gray-500">Enter the client&apos;s primary GSTIN. You can add more GSTINs later.</p>
              <Input label="GSTIN *" value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} placeholder="27AABCU9603R1ZM" hint="15-character GST Identification Number" />
              <Alert variant="info">The client must have an active GST registration. We will verify this with GSTN when access is approved.</Alert>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
                <Button onClick={() => setStep(2)} disabled={gstin.length !== 15}>Continue</Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Billing Model</h2>
              <p className="text-sm text-gray-500">Choose who pays for the IAPFSAI subscription for this client.</p>
              <div className="space-y-3">
                <button
                  onClick={() => setBillingModel("accountant_pays")}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${billingModel === "accountant_pays" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">Firm Pays (Accountant)</p>
                      <p className="text-xs text-gray-500 mt-0.5">Your firm&apos;s subscription covers this client. The client doesn&apos;t need their own IAPFSAI account.</p>
                    </div>
                    {billingModel === "accountant_pays" && <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center shrink-0"><svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>}
                  </div>
                </button>
                <button
                  onClick={() => setBillingModel("client_pays")}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${billingModel === "client_pays" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">Client Pays</p>
                      <p className="text-xs text-gray-500 mt-0.5">Client has their own IAPFSAI subscription. You get delegated access to work on their behalf.</p>
                    </div>
                    {billingModel === "client_pays" && <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center shrink-0"><svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>}
                  </div>
                </button>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={() => setStep(3)}>Continue</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Send Delegation Request</h2>
              <Alert variant="info">
                A delegation request will be sent to <strong>{contactEmail}</strong>. The business owner must approve before you can access their data.
              </Alert>
              <div className="p-4 bg-gray-50 rounded-xl space-y-2 text-sm">
                {[
                  ["Client", clientName],
                  ["Contact", contactName],
                  ["Email", contactEmail],
                  ["GSTIN", gstin],
                  ["Billing", billingModel === "accountant_pays" ? "Firm Pays" : "Client Pays"],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="text-gray-400 w-24 shrink-0">{k}</span>
                    <span className="font-medium text-gray-900">{v}</span>
                  </div>
                ))}
              </div>
              <Alert variant="warning">This is a demo. No real email is sent to {contactEmail}.</Alert>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                <Button onClick={handleSend} loading={sending}>Send Delegation Request</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AccountantLayout>
  )
}
