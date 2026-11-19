"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { OTPInput } from "@/components/forms/otp-input"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { Mail, CheckCircle } from "lucide-react"
import Link from "next/link"

export default function VerifyEmailPage() {
  const router = useRouter()
  const { user, hasMultipleWorkspaces } = useWorkspaceStore()
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState("")
  const [countdown, setCountdown] = useState(180)
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (countdown <= 0) {
      setTimeout(() => setCanResend(true), 0)
      return
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const mins = Math.floor(countdown / 60)
  const secs = countdown % 60

  const handleVerify = async (code: string) => {
    setError("")
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    // Accept any 6-digit code as valid in demo
    if (code.length === 6) {
      setVerified(true)
      setTimeout(() => {
        router.push("/auth/onboarding")
      }, 1500)
    } else {
      setError("Invalid verification code. Please try again.")
    }
    setLoading(false)
  }

  const handleResend = () => {
    setCountdown(180)
    setCanResend(false)
    setError("")
  }

  const email = user?.email ?? "your@email.com"

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
              <span className="text-white font-black">IA</span>
            </div>
            <span className="font-bold text-gray-900">IAPFSAI GST Cloud</span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          {verified ? (
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Email verified!</h2>
              <p className="text-sm text-gray-500">Redirecting to onboarding...</p>
            </div>
          ) : (
            <>
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Mail className="w-7 h-7 text-blue-600" />
              </div>

              <h2 className="text-xl font-bold text-gray-900 text-center mb-1">
                Check your email
              </h2>
              <p className="text-sm text-gray-500 text-center mb-1">
                We sent a 6-digit verification code to
              </p>
              <p className="text-sm font-semibold text-gray-900 text-center mb-6">
                {email}
              </p>

              {error && <Alert variant="error" className="mb-4">{error}</Alert>}

              <div className="flex justify-center mb-5">
                <OTPInput
                  length={6}
                  value={otp}
                  onChange={setOtp}
                  onComplete={handleVerify}
                  error={!!error}
                />
              </div>

              <Button
                className="w-full"
                onClick={() => handleVerify(otp)}
                disabled={otp.length < 6}
                loading={loading}
              >
                Verify Email
              </Button>

              <div className="text-center mt-4">
                {canResend ? (
                  <button onClick={handleResend} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                    Resend verification code
                  </button>
                ) : (
                  <p className="text-sm text-gray-500">
                    Resend code in{" "}
                    <span className="font-medium text-gray-700">{mins}:{secs.toString().padStart(2, "0")}</span>
                  </p>
                )}
              </div>

              <div className="mt-4 text-center">
                <Link href="/auth/register" className="text-xs text-gray-400 hover:text-gray-600">
                  Wrong email? Go back
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
