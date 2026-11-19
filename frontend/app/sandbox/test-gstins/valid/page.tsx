"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"
import { ShieldCheck, KeyRound, Building2 } from "lucide-react"

export default function AddValidTestGSTINPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [gstin, setGstin] = useState("29AAFCD5862R1ZR")
  const [tradeName, setTradeName] = useState("Tech Solutions Staging")
  const [email, setEmail] = useState("testing@techsolutions.com")
  const [mobile, setMobile] = useState("9876543210")
  const [step, setStep] = useState(1)
  const [otp, setOtp] = useState("")

  const handleSave = () => {
    toast("success", "Valid Test GSTIN Added", `${gstin} authorized in sandbox.`)
    router.push("/sandbox/test-gstins")
  }

  return (
    <AppLayout>
      <div className="max-w-xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "Sandbox", href: "/sandbox" },
            { label: "Test GSTINs", href: "/sandbox/test-gstins" },
            { label: "Add Valid Test GSTIN" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Add Live GSTIN to Sandbox</h1>
              <p className="text-xs text-slate-500">Bind your real corporate GSTIN for staging payload verification.</p>
            </div>
          </div>

          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Live GSTIN *</label>
                <input
                  type="text"
                  maxLength={15}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border rounded-lg uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Trade Name *</label>
                <input
                  type="text"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Signatory Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Signatory Mobile</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3 py-2 text-xs border rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-between">
                <Link href="/sandbox/test-gstins">
                  <Button variant="outline" size="sm" className="text-xs">Cancel</Button>
                </Link>
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold px-5" onClick={() => setStep(2)}>
                  Send Signatory OTP
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Signatory OTP Verification</h2>
              <p className="text-xs text-slate-600">Enter code sent to {mobile} to approve sandbox binding.</p>

              <div className="py-2">
                <OTPInput length={6} onComplete={(v) => { setOtp(v); handleSave(); }} />
                <p className="text-xs text-slate-400 mt-2">Test OTP: Enter any 6 digits (e.g. 123456)</p>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)} className="text-xs">Back</Button>
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold px-5" onClick={handleSave}>
                  Authorize & Save
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
