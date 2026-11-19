"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShieldCheck, ArrowLeft, RefreshCw, KeyRound, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"

export default function VerifyOtpPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()
  const [timer, setTimer] = useState(45)
  const [canResend, setCanResend] = useState(false)
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000)
      return () => clearInterval(interval)
    } else {
      setCanResend(true)
    }
  }, [timer])

  const handleVerify = (code?: string) => {
    const final = code || otp
    if (final.length !== 6) {
      setError("Please enter the complete 6-digit verification code.")
      return
    }
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast("success", "OTP Verified Successfully", "Proceeding to portal.")
      router.push("/dashboard")
    }, 700)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
          <KeyRound className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Two-Factor OTP Verification</h2>
        <p className="text-sm text-slate-600 mt-2 mb-6">
          Enter the security token sent to your registered mobile ending in <span className="font-semibold text-slate-800">•••• 3210</span>
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg text-left">
            {error}
          </div>
        )}

        <div className="mb-6">
          <OTPInput length={6} onComplete={(val) => { setOtp(val); handleVerify(val); }} />
          <p className="text-xs text-slate-400 mt-2">Enter code (e.g. 123456)</p>
        </div>

        <Button
          onClick={() => handleVerify()}
          disabled={loading}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg mb-4"
        >
          {loading ? "Verifying..." : "Confirm & Authenticate"}
        </Button>

        <div className="text-xs text-slate-500 flex items-center justify-center gap-2 mb-6">
          {canResend ? (
            <button
              onClick={() => { setTimer(45); setCanResend(false); toast("info", "New OTP Dispatched"); }}
              className="text-blue-600 font-semibold hover:underline flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Resend Code
            </button>
          ) : (
            <span className="text-slate-400">Resend available in {timer}s</span>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <Link href="/login" className="flex items-center gap-1 hover:text-slate-800">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
          <div className="flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5" /> 2FA Protected
          </div>
        </div>
      </div>
    </div>
  )
}
