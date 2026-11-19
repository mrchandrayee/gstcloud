"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { StepProgress } from "@/components/ui/progress"
import { FileUpload } from "@/components/forms/file-upload"
import { OTPInput } from "@/components/forms/otp-input"
import { useToast } from "@/components/ui/toast"
import { MOCK_PROD_APP } from "@/lib/mock/developer"
import { Check, ChevronLeft, ChevronRight, Rocket, Plus, Trash2 } from "lucide-react"
import Link from "next/link"

const steps = [
  { label: "Organisation" }, { label: "KYC" }, { label: "SPOC" },
  { label: "Static IPs" }, { label: "Test Report" }, { label: "Review" },
  { label: "Confirm" },
]

function ipValid(ip: string) {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(ip)
}

export default function ProductionApplyPage() {
  const router = useRouter()
  const { success } = useToast()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Form state
  const [orgName, setOrgName] = useState(MOCK_PROD_APP.organisationName)
  const [gstin, setGstin] = useState(MOCK_PROD_APP.gstin)
  const [intType, setIntType] = useState(MOCK_PROD_APP.integrationType)
  const [p1Name, setP1Name] = useState(MOCK_PROD_APP.primarySpocName)
  const [p1Email, setP1Email] = useState(MOCK_PROD_APP.primarySpocEmail)
  const [p1Mobile, setP1Mobile] = useState(MOCK_PROD_APP.primarySpocMobile)
  const [p2Name, setP2Name] = useState(MOCK_PROD_APP.secondarySpocName ?? "")
  const [p2Email, setP2Email] = useState(MOCK_PROD_APP.secondarySpocEmail ?? "")
  const [ips, setIps] = useState<string[]>([...MOCK_PROD_APP.staticIps, ""])
  const [otp, setOtp] = useState("")

  const handleOTPComplete = async (code: string) => {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 1500))
    setSubmitting(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <DeveloperLayout breadcrumbs={[
        { label: "Dashboard", href: "/developer/dashboard" },
        { label: "Production", href: "/developer/production" },
        { label: "Applied" },
      ]}>
        <div className="max-w-lg mx-auto">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center space-y-5">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
              <Rocket className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Application Submitted</h2>
              <p className="text-xs text-gray-400 mt-1">Reference: PROD-APP-2024-47</p>
            </div>
            <Alert variant="info">
              Your application is now under review. IAPFSAI typically responds within <strong>3–5 business days</strong>.
              You will receive an email at <strong>{p1Email}</strong>.
            </Alert>
            <Alert variant="warning">
              Production access is NOT active until IAPFSAI explicitly approves your application.
              Continue using Sandbox for all testing.
            </Alert>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" asChild><Link href="/developer/production/status">Track Status</Link></Button>
              <Button asChild><Link href="/developer/dashboard">Back to Dashboard</Link></Button>
            </div>
          </div>
        </div>
      </DeveloperLayout>
    )
  }

  return (
    <DeveloperLayout breadcrumbs={[
      { label: "Dashboard", href: "/developer/dashboard" },
      { label: "Production", href: "/developer/production" },
      { label: "Apply" },
    ]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Production Access Application</h1>
        <p className="text-sm text-gray-500 mt-0.5">Step {step + 1} of {steps.length}</p>
      </div>

      <div className="mb-8 overflow-x-auto pb-2">
        <StepProgress steps={steps} current={step} />
      </div>

      <div className="max-w-2xl">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">

          {/* Step 0 — Organisation */}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-gray-900">Organisation Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Input label="Organisation Name *" value={orgName} onChange={(e) => setOrgName(e.target.value)} required />
                </div>
                <Input label="Primary GSTIN *" value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} required />
                <Select label="Integration Type *" value={intType}
                  onChange={(e) => setIntType(e.target.value as typeof intType)}
                  options={[
                    { value: "ERP", label: "ERP Software" }, { value: "ASP", label: "ASP (Application Service Provider)" },
                    { value: "GSP", label: "GSP (GST Suvidha Provider)" }, { value: "Billing", label: "Billing / Invoicing Software" },
                    { value: "Custom", label: "Custom Integration" },
                  ]} />
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
                <p className="font-medium mb-1">Test Activity Summary</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>Sandbox API calls: <strong>{MOCK_PROD_APP.testCallCount}</strong></div>
                  <div>Success rate: <strong>{MOCK_PROD_APP.testSuccessRate}%</strong></div>
                </div>
              </div>
              <Button onClick={() => setStep(1)} iconRight={<ChevronRight className="w-4 h-4" />}>Continue</Button>
            </div>
          )}

          {/* Step 1 — KYC */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-gray-900">KYC Documents</h2>
              <Alert variant="info">All documents must be valid, clearly legible, and in PDF, JPG, or PNG format (max 5MB each).</Alert>
              <FileUpload label="GST Registration Certificate *" accept=".pdf,.jpg,.png" maxSize={5 * 1024 * 1024} hint="PDF or image of your GSTN-issued registration certificate" />
              <FileUpload label="PAN Card *" accept=".pdf,.jpg,.png" maxSize={5 * 1024 * 1024} hint="Company PAN card" />
              <FileUpload label="Certificate of Incorporation (optional)" accept=".pdf" maxSize={5 * 1024 * 1024} hint="Required for companies registered after 2018" />
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(0)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => setStep(2)} iconRight={<ChevronRight className="w-4 h-4" />}>Continue</Button>
              </div>
            </div>
          )}

          {/* Step 2 — SPOC */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-gray-900">SPOC — Point of Contact</h2>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Primary Contact *</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input label="Full Name" value={p1Name} onChange={(e) => setP1Name(e.target.value)} required />
                  <Input label="Email" type="email" value={p1Email} onChange={(e) => setP1Email(e.target.value)} required />
                  <Input label="Mobile" type="tel" value={p1Mobile} onChange={(e) => setP1Mobile(e.target.value)} required />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Secondary Contact (optional)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input label="Full Name" value={p2Name} onChange={(e) => setP2Name(e.target.value)} />
                  <Input label="Email" type="email" value={p2Email} onChange={(e) => setP2Email(e.target.value)} />
                  <Input label="Mobile" type="tel" />
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => setStep(3)} disabled={!p1Name || !p1Email || !p1Mobile} iconRight={<ChevronRight className="w-4 h-4" />}>Continue</Button>
              </div>
            </div>
          )}

          {/* Step 3 — Static IPs */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Static IP Addresses</h2>
                <p className="text-sm text-gray-500 mt-0.5">Add 1–4 static IPs from which your servers will make API calls. Dynamic/residential IPs are not accepted.</p>
              </div>
              <div className="space-y-3">
                {ips.map((ip, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="flex-1">
                      <Input
                        placeholder="103.21.244.0"
                        value={ip}
                        onChange={(e) => setIps((prev) => { const n = [...prev]; n[idx] = e.target.value; return n })}
                        error={ip && !ipValid(ip) ? "Invalid IP format" : ""}
                      />
                    </div>
                    {ips.length > 1 && (
                      <button onClick={() => setIps((p) => p.filter((_, i) => i !== idx))}
                        className="mt-0 p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors h-10 self-start">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {ips.length < 4 && (
                <Button variant="outline" size="sm" onClick={() => setIps((p) => [...p, ""])}>
                  <Plus className="w-4 h-4" />Add IP Address
                </Button>
              )}
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => setStep(4)} disabled={ips.filter((ip) => ip && ipValid(ip)).length === 0} iconRight={<ChevronRight className="w-4 h-4" />}>Continue</Button>
              </div>
            </div>
          )}

          {/* Step 4 — Test Report */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-gray-900">API Test Report</h2>
              <Alert variant="info">
                Your test report must include: a summary of all API endpoints tested, success/failure rates, error scenarios tested, and your integration architecture overview.
              </Alert>
              <FileUpload label="Upload Test Report *" accept=".pdf" maxSize={10 * 1024 * 1024} hint="PDF format, max 10MB" />
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm">
                <p className="font-medium text-gray-900 mb-2">Your Sandbox Activity</p>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                  <div>Total calls: <strong>{MOCK_PROD_APP.testCallCount}</strong></div>
                  <div>Success rate: <strong>{MOCK_PROD_APP.testSuccessRate}%</strong></div>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(3)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => setStep(5)} iconRight={<ChevronRight className="w-4 h-4" />}>Continue</Button>
              </div>
            </div>
          )}

          {/* Step 5 — Review */}
          {step === 5 && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-gray-900">Review Application</h2>
              <div className="space-y-3 text-sm">
                {[
                  { label: "Organisation", value: orgName },
                  { label: "GSTIN", value: gstin },
                  { label: "Integration Type", value: intType },
                  { label: "Primary SPOC", value: `${p1Name} · ${p1Email} · ${p1Mobile}` },
                  { label: "Static IPs", value: ips.filter((ip) => ip && ipValid(ip)).join(", ") },
                  { label: "KYC Documents", value: "3 documents uploaded ✓" },
                  { label: "Test Report", value: "Uploaded ✓" },
                ].map((r) => (
                  <div key={r.label} className="flex gap-2 py-2 border-b border-gray-50">
                    <span className="text-gray-400 w-36 shrink-0">{r.label}</span>
                    <span className="font-medium text-gray-900">{r.value}</span>
                  </div>
                ))}
              </div>
              <Alert variant="warning">
                By submitting, you confirm all information is accurate. False information will result in rejection.
              </Alert>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(4)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => setStep(6)} iconRight={<ChevronRight className="w-4 h-4" />}>Proceed to Confirmation</Button>
              </div>
            </div>
          )}

          {/* Step 6 — OTP Confirm */}
          {step === 6 && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-gray-900">Final Confirmation</h2>
              <Alert variant="info">An OTP has been sent to <strong>{p1Email}</strong>. Enter it to submit your application.</Alert>
              <div className="flex justify-center py-2">
                <OTPInput length={6} value={otp} onChange={setOtp} onComplete={handleOTPComplete} />
              </div>
              {submitting && (
                <div className="text-center">
                  <p className="text-sm text-gray-500">Submitting your application…</p>
                </div>
              )}
              <p className="text-xs text-center text-gray-400">Enter any 6 digits for the demo</p>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(5)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => handleOTPComplete(otp)} loading={submitting} disabled={otp.length < 6}>
                  <Rocket className="w-4 h-4" />Submit Application
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DeveloperLayout>
  )
}
