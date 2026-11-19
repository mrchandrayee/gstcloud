"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { StepProgress } from "@/components/ui/progress"
import { OTPInput } from "@/components/forms/otp-input"
import { Alert } from "@/components/feedback/alert"
import { CheckCircle, Building2, ArrowRight } from "lucide-react"
import Link from "next/link"

const INDIAN_STATES = [
  { value: "27", label: "Maharashtra" }, { value: "29", label: "Karnataka" },
  { value: "07", label: "Delhi" }, { value: "24", label: "Gujarat" },
  { value: "33", label: "Tamil Nadu" }, { value: "09", label: "Uttar Pradesh" },
  { value: "19", label: "West Bengal" }, { value: "36", label: "Telangana" },
]

const INDUSTRIES = [
  { value: "manufacturing", label: "Manufacturing" },
  { value: "retail", label: "Retail / Trading" },
  { value: "services", label: "Services" },
  { value: "technology", label: "Technology" },
  { value: "healthcare", label: "Healthcare" },
  { value: "other", label: "Other" },
]

const steps = [
  { label: "Company" },
  { label: "GSTIN" },
  { label: "Plan" },
  { label: "Done" },
]

export default function OnboardingPage() {
  const router = useRouter()
  const { activeWorkspace } = useWorkspaceStore()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [gstinFetched, setGstinFetched] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState("")
  const [gstinVerified, setGstinVerified] = useState(false)
  const [form, setForm] = useState({
    companyName: "ACME Technologies Pvt Ltd",
    industry: "", employees: "", state: "27", website: "",
    gstin: "", signatoryEmail: "", signatoryMobile: "",
  })

  const fetchGSTIN = async () => {
    if (form.gstin.length < 15) return
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setGstinFetched(true)
    setLoading(false)
  }

  const handleSendOTP = async () => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    setOtpSent(true)
    setLoading(false)
  }

  const handleVerifyOTP = async (code: string) => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setGstinVerified(true)
    setLoading(false)
  }

  const handleFinish = async () => {
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    const ws = activeWorkspace?.workspaceType ?? "business"
    router.push(`/${ws}/dashboard`)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
              <span className="text-white font-black">IA</span>
            </div>
            <span className="font-bold text-gray-900">IAPFSAI GST Cloud</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Set up your workspace</h1>
          <p className="text-sm text-gray-500">Just a few details to get you started</p>
        </div>

        <div className="mb-8 overflow-x-auto pb-2">
          <StepProgress steps={steps} current={step} />
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          {/* Step 0 — Company */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Your company details</h2>
                <p className="text-sm text-gray-500">Tell us about your business</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Input label="Company Name" required value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                </div>
                <Select label="Industry" value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  options={[{ value: "", label: "Select industry" }, ...INDUSTRIES]} />
                <Select label="Employees" value={form.employees}
                  onChange={(e) => setForm({ ...form, employees: e.target.value })}
                  options={[
                    { value: "", label: "Select range" },
                    { value: "1-10", label: "1–10" }, { value: "11-50", label: "11–50" },
                    { value: "51-200", label: "51–200" }, { value: "200+", label: "200+" },
                  ]} />
                <Select label="State" required value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  options={[{ value: "", label: "Select state" }, ...INDIAN_STATES]} />
                <Input label="Website (optional)" value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://yourcompany.com" />
              </div>
              <Button className="w-full" onClick={() => setStep(1)}>
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Step 1 — GSTIN */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Add your GSTIN</h2>
                <p className="text-sm text-gray-500">Required to generate e-invoices. You can skip and add later.</p>
              </div>

              {!gstinVerified ? (
                <>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Input
                        label="GSTIN"
                        value={form.gstin}
                        onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                        placeholder="27AABCU9603R1ZM"
                        hint="15-character GST Identification Number"
                      />
                    </div>
                    <div className="mt-7">
                      <Button variant="outline" onClick={fetchGSTIN} loading={loading && !gstinFetched}
                        disabled={form.gstin.length < 15}>
                        Verify
                      </Button>
                    </div>
                  </div>

                  {gstinFetched && (
                    <Alert variant="success" title="GSTIN Found">
                      <div className="text-sm space-y-1 mt-1">
                        <p>Legal Name: <strong>ACME Technologies Private Limited</strong></p>
                        <p>State: <strong>Maharashtra (27)</strong></p>
                        <p>Status: <strong>Active</strong></p>
                      </div>
                    </Alert>
                  )}

                  {gstinFetched && !otpSent && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="Signatory Email" type="email" value={form.signatoryEmail}
                          onChange={(e) => setForm({ ...form, signatoryEmail: e.target.value })}
                          placeholder="signatory@company.com" />
                        <Input label="Signatory Mobile" value={form.signatoryMobile}
                          onChange={(e) => setForm({ ...form, signatoryMobile: e.target.value })}
                          placeholder="9876543210" />
                      </div>
                      <Button onClick={handleSendOTP} loading={loading}>Send OTP for Verification</Button>
                    </div>
                  )}

                  {otpSent && (
                    <div className="space-y-4">
                      <Alert variant="info">OTP sent to signatory email and mobile. Enter any 6 digits to verify in demo.</Alert>
                      <div className="flex justify-center">
                        <OTPInput length={6} value={otp} onChange={setOtp} onComplete={handleVerifyOTP} />
                      </div>
                      {loading && <p className="text-sm text-center text-gray-500">Verifying...</p>}
                    </div>
                  )}
                </>
              ) : (
                <Alert variant="success" title="GSTIN Verified Successfully">
                  27AABCU9603R1ZM — ACME Technologies has been verified and added.
                </Alert>
              )}

              <div className="flex gap-3 pt-2">
                <Button variant="ghost" onClick={() => setStep(2)} className="text-gray-500 text-sm">
                  Skip for now
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => setStep(2)}
                  disabled={!gstinVerified && form.gstin.length > 0 && !gstinVerified}
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2 — Plan */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Choose your plan</h2>
                <p className="text-sm text-gray-500">Start free, upgrade anytime. No credit card required.</p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {[
                  { name: "Free", price: "₹0", irns: "100", gstins: "1", badge: "", highlight: false },
                  { name: "Starter", price: "₹999/mo", irns: "1,000", gstins: "3", badge: "", highlight: false },
                  { name: "Growth", price: "₹2,999/mo", irns: "10,000", gstins: "25", badge: "Most Popular", highlight: true },
                ].map((plan) => (
                  <div key={plan.name} className={`p-4 rounded-xl border-2 ${plan.highlight ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white"}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{plan.name}</span>
                          {plan.badge && <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">{plan.badge}</span>}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{plan.gstins} GSTINs · {plan.irns} IRNs/month</p>
                      </div>
                      <span className="font-bold text-gray-900">{plan.price}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(3)}>
                  Start with Free
                </Button>
                <Button className="flex-1" onClick={() => setStep(3)}>
                  Start Growth Trial
                </Button>
              </div>
              <p className="text-center text-xs text-gray-400">
                All plans include a 14-day trial. <Link href="/pricing" className="text-blue-600">Compare plans →</Link>
              </p>
            </div>
          )}

          {/* Step 3 — Done */}
          {step === 3 && (
            <div className="text-center space-y-5">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">You&apos;re all set!</h2>
                <p className="text-sm text-gray-500 mt-1">Your workspace is ready. Let&apos;s create your first e-invoice.</p>
              </div>
              <div className="text-left space-y-2 bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-gray-700">Account created</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-gray-700">Email verified</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {gstinVerified ? (
                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  ) : (
                    <div className="w-4 h-4 border-2 border-gray-300 rounded-full shrink-0" />
                  )}
                  <span className="text-gray-700">
                    {gstinVerified ? "GSTIN verified" : "GSTIN pending (add from dashboard)"}
                  </span>
                </div>
              </div>
              <Button className="w-full" size="lg" onClick={handleFinish} loading={loading}>
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
