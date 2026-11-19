"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"
import { mockGstins } from "@/lib/mock-data"
import { CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft, RefreshCw, KeyRound, Building2 } from "lucide-react"

export default function GSTINVerifyPage() {
  const params = useParams()
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()
  const gstinId = (params?.id as string) || "1"
  const gstin = mockGstins.find((g) => g.id === gstinId) || mockGstins[0]

  const [step, setStep] = useState(1)
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)

  const handleVerifyOTP = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep(3)
      toast("success", "GSTIN Verified", "Government authorization active.")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "GSTIN Management", href: "/gstins" },
            { label: gstin.gstin, href: `/gstins/${gstin.id}` },
            { label: "Government Verification" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
          {step === 1 && (
            <div className="space-y-4">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto border border-blue-100">
                <Building2 className="w-7 h-7" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">Verify GSTIN Legal Authorization</h1>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Authenticate <span className="font-mono font-bold text-slate-800">{gstin.gstin}</span> ({gstin.tradeName}) via GSTN Signatory OTP.
              </p>

              <div className="p-4 bg-slate-50 border rounded-xl max-w-md mx-auto text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Signatory Email:</span>
                  <span className="font-semibold text-slate-800">{gstin.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Signatory Mobile:</span>
                  <span className="font-semibold text-slate-800">+91 {gstin.mobile}</span>
                </div>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <Link href={`/gstins/${gstin.id}`}>
                  <Button variant="outline" size="sm" className="text-xs">Cancel</Button>
                </Link>
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold px-5" onClick={() => setStep(2)}>
                  Send Verification OTP
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto border border-blue-100">
                <KeyRound className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Enter Signatory OTP</h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Enter the 6-digit verification code sent to the authorized mobile for {gstin.gstin}.
              </p>

              <div className="py-4">
                <OTPInput length={6} onComplete={(v) => { setOtp(v); handleVerifyOTP(); }} />
                <p className="text-xs text-slate-400 mt-2">Test OTP: Enter any 6 digits (e.g. 123456)</p>
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <Button variant="outline" size="sm" onClick={() => setStep(1)} className="text-xs">Back</Button>
                <Button
                  size="sm"
                  disabled={loading}
                  onClick={handleVerifyOTP}
                  className="bg-blue-600 text-white text-xs font-semibold px-5"
                >
                  {loading ? "Verifying with GSTN..." : "Confirm & Authorize"}
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">GSTIN Successfully Verified!</h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Government GSTN consent has been confirmed. You can now configure IRP direct credentials or generate live e-invoices.
              </p>

              <div className="pt-4 flex justify-center gap-3">
                <Link href={`/gstins/${gstin.id}`}>
                  <Button variant="outline" size="sm" className="text-xs">View GSTIN Details</Button>
                </Link>
                <Link href={`/gstins/${gstin.id}/api-access`}>
                  <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold">
                    Configure GSP Access →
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
