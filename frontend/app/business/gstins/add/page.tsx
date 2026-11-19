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
import { OTPInput } from "@/components/forms/otp-input"
import { useToast } from "@/components/ui/toast"
import { simulateGSTINFetch } from "@/lib/mock/business"
import { CheckCircle, ChevronLeft, ChevronRight, Search } from "lucide-react"
import Link from "next/link"

const steps = [
  { label: "Enter GSTIN" },
  { label: "Verify Details" },
  { label: "OTP Verification" },
  { label: "Done" },
]

export default function AddGSTINPage() {
  const router = useRouter()
  const { success } = useToast()
  const [step, setStep] = useState(0)
  const [gstin, setGstin] = useState("")
  const [fetching, setFetching] = useState(false)
  const [fetchedData, setFetchedData] = useState<Record<string, string> | null>(null)
  const [fetchError, setFetchError] = useState("")
  const [sigEmail, setSigEmail] = useState("")
  const [sigMobile, setSigMobile] = useState("")
  const [otp, setOtp] = useState("")
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [displayName, setDisplayName] = useState("")

  const handleFetch = async () => {
    setFetchError("")
    setFetching(true)
    const res = await simulateGSTINFetch(gstin)
    setFetching(false)
    if (res.found && res.data) {
      setFetchedData({
        legalName: res.data.legalName ?? "",
        tradeName: res.data.tradeName ?? "",
        state: res.data.state ?? "",
        stateCode: res.data.stateCode ?? "",
        registrationType: res.data.registrationType ?? "Regular",
        status: res.data.status ?? "active",
      })
      setDisplayName(res.data.tradeName ?? "")
      setStep(1)
    } else {
      setFetchError("GSTIN not found. Please check the number and try again.")
    }
  }

  const handleVerifyOTP = async (code: string) => {
    setVerifyingOtp(true)
    await new Promise((r) => setTimeout(r, 1200))
    setVerifyingOtp(false)
    setStep(3)
  }

  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "My GSTINs", href: "/business/gstins" },
      { label: "Add GSTIN" },
    ]}>
      <PageHeader title="Add New GSTIN" subtitle="Register a new GST Identification Number for your company" />

      <div className="max-w-xl">
        <div className="mb-8">
          <StepProgress steps={steps} current={step} />
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
          {/* Step 0 — Enter GSTIN */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900 mb-1">Enter your GSTIN</h2>
                <p className="text-sm text-gray-500">We&apos;ll fetch the registration details automatically.</p>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    label="GSTIN *"
                    value={gstin}
                    onChange={(e) => { setGstin(e.target.value.toUpperCase()); setFetchError("") }}
                    placeholder="27AABCU9603R1ZM"
                    hint="15-character GST Identification Number"
                    error={fetchError}
                  />
                </div>
                <div className="mt-7">
                  <Button onClick={handleFetch} loading={fetching} disabled={gstin.length !== 15}>
                    <Search className="w-4 h-4" />
                    Fetch
                  </Button>
                </div>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
                <p className="font-medium mb-1">What happens next?</p>
                <ol className="list-decimal list-inside space-y-1 text-blue-600">
                  <li>We fetch your GSTIN details from GSTN records</li>
                  <li>Confirm the authorized signatory contact</li>
                  <li>Send OTP to verify ownership</li>
                  <li>GSTIN is added and ready to use</li>
                </ol>
              </div>
            </div>
          )}

          {/* Step 1 — Verify Details */}
          {step === 1 && fetchedData && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900 mb-1">Confirm GSTIN Details</h2>
                <p className="text-sm text-gray-500">These details were fetched from GSTN records.</p>
              </div>
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl space-y-2 text-sm">
                {Object.entries({
                  GSTIN: gstin,
                  "Legal Name": fetchedData.legalName,
                  "Trade Name": fetchedData.tradeName,
                  State: fetchedData.state,
                  "Registration Type": fetchedData.registrationType,
                  Status: fetchedData.status,
                }).map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="text-gray-500 w-36 shrink-0">{k}</span>
                    <span className="font-medium text-gray-900">{v}</span>
                  </div>
                ))}
              </div>
              <Input label="Display Name (optional)"
                value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                hint="Friendly name shown in your dashboard" />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Signatory Email *" type="email" required value={sigEmail}
                  onChange={(e) => setSigEmail(e.target.value)} placeholder="signatory@company.com" />
                <Input label="Signatory Mobile *" required value={sigMobile}
                  onChange={(e) => setSigMobile(e.target.value)} placeholder="9876543210" />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(0)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => setStep(2)} disabled={!sigEmail || !sigMobile}>
                  Send OTP <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2 — OTP */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900 mb-1">OTP Verification</h2>
                <p className="text-sm text-gray-500">Enter the OTP sent to <strong>{sigEmail}</strong> and <strong>{sigMobile}</strong>.</p>
              </div>
              <Alert variant="info">OTP sent. Enter any 6 digits to verify in this demo.</Alert>
              <div className="flex justify-center py-2">
                <OTPInput length={6} value={otp} onChange={setOtp} onComplete={handleVerifyOTP} />
              </div>
              {verifyingOtp && <p className="text-sm text-center text-gray-500">Verifying...</p>}
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} iconLeft={<ChevronLeft className="w-4 h-4" />}>Back</Button>
                <Button onClick={() => handleVerifyOTP(otp)} disabled={otp.length < 6} loading={verifyingOtp}>Verify OTP</Button>
              </div>
            </div>
          )}

          {/* Step 3 — Done */}
          {step === 3 && (
            <div className="text-center space-y-5 py-4">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">GSTIN Added Successfully</h2>
                <p className="text-sm text-gray-500 mt-1">{gstin} has been verified and is now active.</p>
              </div>
              <div className="text-left p-4 bg-gray-50 rounded-xl text-sm space-y-2">
                <div className="flex gap-2"><span className="text-gray-500 w-32">GSTIN</span><span className="font-mono font-semibold">{gstin}</span></div>
                <div className="flex gap-2"><span className="text-gray-500 w-32">Legal Name</span><span className="font-medium">{fetchedData?.legalName}</span></div>
                <div className="flex gap-2"><span className="text-gray-500 w-32">Status</span><span className="text-green-700 font-medium">Active</span></div>
              </div>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" asChild><Link href="/business/gstins">View All GSTINs</Link></Button>
                <Button asChild><Link href="/business/invoices/create">Create Invoice</Link></Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </BusinessLayout>
  )
}
