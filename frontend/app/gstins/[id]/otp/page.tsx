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
import { KeyRound, ShieldCheck, CheckCircle2 } from "lucide-react"

export default function GSTINOTPPage() {
  const params = useParams()
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()
  const gstinId = (params?.id as string) || "1"
  const gstin = mockGstins.find((g) => g.id === gstinId) || mockGstins[0]

  const [loading, setLoading] = useState(false)

  const handleVerify = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast("success", "OTP Authenticated", "GSTIN access granted.")
      router.push(`/gstins/${gstin.id}`)
    }, 700)
  }

  return (
    <AppLayout>
      <div className="max-w-md mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "GSTINs", href: "/gstins" },
            { label: gstin.gstin, href: `/gstins/${gstin.id}` },
            { label: "OTP Verification" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
            <KeyRound className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Authorize Signatory OTP</h2>
          <p className="text-xs text-slate-600 mt-1 mb-6">
            Enter the 6-digit code sent to <span className="font-semibold text-slate-800">{gstin.mobile}</span>
          </p>

          <div className="mb-6">
            <OTPInput length={6} onComplete={handleVerify} />
          </div>

          <Button onClick={handleVerify} disabled={loading} className="w-full bg-blue-600 text-white text-xs font-semibold py-2.5">
            {loading ? "Verifying..." : "Confirm & Save"}
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}
