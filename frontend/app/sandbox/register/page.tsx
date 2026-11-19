"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"
import { FlaskConical, CheckCircle2, ChevronRight, ChevronLeft, ArrowRight } from "lucide-react"

export default function SandboxRegisterPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()
  const [step, setStep] = useState(1)

  const [form, setForm] = useState({
    gstin: "27AABCU9603R1ZM",
    userType: "Taxpayer",
    orgName: "ACME Technologies Sandbox",
    email: "sandbox@acmetech.com",
    mobile: "9876543210",
  })
  const [otp, setOtp] = useState("")

  const handleComplete = () => {
    toast("success", "Sandbox Registered", "Test credentials generated.")
    router.push("/sandbox")
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "Sandbox", href: "/sandbox" }, { label: "Sandbox Registration" }]} />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Sandbox Environment Registration</h1>
              <p className="text-xs text-slate-500">Step {step} of 6 — Setup test credentials and mock GSTN simulator.</p>
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Step 1 — Organisation GSTIN</h2>
              <input
                type="text"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 text-xs font-mono font-bold border rounded-lg uppercase"
              />
              <div className="flex justify-end pt-4">
                <Button size="sm" className="bg-amber-600 text-white text-xs font-semibold" onClick={() => setStep(2)}>
                  Continue <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Step 2 — User Type</h2>
              <select
                value={form.userType}
                onChange={(e) => setForm({ ...form, userType: e.target.value })}
                className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
              >
                <option>Taxpayer (Direct Integration)</option>
                <option>Intermediary / ASP Software Partner</option>
                <option>E-Commerce Marketplace Operator</option>
              </select>
              <div className="flex justify-between pt-4">
                <Button variant="outline" size="sm" onClick={() => setStep(1)} className="text-xs">Back</Button>
                <Button size="sm" className="bg-amber-600 text-white text-xs font-semibold" onClick={() => setStep(3)}>
                  Continue <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Step 3 — Organisation Name</h2>
              <input
                type="text"
                value={form.orgName}
                onChange={(e) => setForm({ ...form, orgName: e.target.value })}
                className="w-full px-3 py-2 text-xs border rounded-lg"
              />
              <div className="flex justify-between pt-4">
                <Button variant="outline" size="sm" onClick={() => setStep(2)} className="text-xs">Back</Button>
                <Button size="sm" className="bg-amber-600 text-white text-xs font-semibold" onClick={() => setStep(4)}>
                  Continue <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Step 4 — Authorised Signatory Contact</h2>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs border rounded-lg"
                  placeholder="Email"
                />
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="w-full px-3 py-2 text-xs border rounded-lg"
                  placeholder="Mobile"
                />
              </div>
              <div className="flex justify-between pt-4">
                <Button variant="outline" size="sm" onClick={() => setStep(3)} className="text-xs">Back</Button>
                <Button size="sm" className="bg-amber-600 text-white text-xs font-semibold" onClick={() => setStep(5)}>
                  Send Signatory OTP <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="text-center py-4 space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Step 5 — Enter Verification OTP</h2>
              <p className="text-xs text-slate-500">Sent to signatory mobile {form.mobile}</p>
              <OTPInput length={6} onComplete={(v) => { setOtp(v); setStep(6); }} />
              <div className="flex justify-between pt-4">
                <Button variant="outline" size="sm" onClick={() => setStep(4)} className="text-xs">Back</Button>
                <Button size="sm" className="bg-amber-600 text-white text-xs font-semibold" onClick={() => setStep(6)}>
                  Verify OTP
                </Button>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Sandbox Registration Complete!</h2>
              <p className="text-xs text-slate-600">Your sandbox client ID and initial dummy test GSTIN have been provisioned.</p>
              <div className="pt-4 flex justify-center">
                <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-6" onClick={handleComplete}>
                  Open Sandbox Dashboard →
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
