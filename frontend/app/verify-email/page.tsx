"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CheckCircle2, Mail, RefreshCw, ArrowLeft, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"

export default function VerifyEmailPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [otp, setOtp] = useState("")
  const [timer, setTimer] = useState(59)
  const [canResend, setCanResend] = useState(false)
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000)
      return () => clearInterval(interval)
    } else {
      setCanResend(true)
    }
  }, [timer])

  const handleResend = () => {
    if (!canResend) return
    setTimer(59)
    setCanResend(false)
    setError("")
    toast("info", "OTP Resent", "A new 6-digit code was sent to developer@acmetech.com")
  }

  const handleVerify = (codeToVerify?: string) => {
    const finalOtp = codeToVerify || otp
    if (finalOtp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.")
      return
    }

    setLoading(true)
    setError("")

    setTimeout(() => {
      setLoading(false)
      if (finalOtp === "123456" || finalOtp.length === 6) {
        setVerified(true)
        toast("success", "Email Verified!", "Your account is active. Redirecting to onboarding...")
        setTimeout(() => {
          router.push("/onboarding")
        }, 1200)
      } else {
        setError("Invalid OTP. Try entering 123456 for testing.")
      }
    }, 800)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
        {verified ? (
          <div className="py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Email Verified!</h2>
            <p className="text-sm text-slate-600">
              Your organization account has been authorized. Taking you to the GSTIN onboarding wizard...
            </p>
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mt-4" />
          </div>
        ) : (
          <>
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
              <Mail className="w-7 h-7" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Verify Your Email</h2>
            <p className="text-sm text-slate-600 mt-2 mb-1">
              We sent a 6-digit verification code to
            </p>
            <p className="font-semibold text-sm text-slate-800 mb-6 bg-slate-100 py-1.5 px-3 rounded-lg inline-block">
              developer@acmetech.com
            </p>

            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg text-left">
                {error}
              </div>
            )}

            <div className="mb-6">
              <OTPInput
                length={6}
                onComplete={(code) => {
                  setOtp(code)
                  handleVerify(code)
                }}
              />
              <p className="text-xs text-slate-400 mt-2">
                Tip: Enter any 6-digit number (e.g. 123456)
              </p>
            </div>

            <Button
              onClick={() => handleVerify()}
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg mb-4"
            >
              {loading ? "Verifying OTP..." : "Verify & Proceed"}
            </Button>

            <div className="text-xs text-slate-500 flex items-center justify-center gap-2 mb-6">
              <span>Didn't receive the email?</span>
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResend}
                  className="font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Resend OTP
                </button>
              ) : (
                <span className="text-slate-400">Resend in {timer}s</span>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <Link href="/login" className="flex items-center gap-1 hover:text-slate-800">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
              <div className="flex items-center gap-1 text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5" /> GSTN Secured
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
