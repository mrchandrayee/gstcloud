"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { apiRequest } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/feedback/alert"
import { CheckCircle, Mail, ShieldCheck } from "lucide-react"

export default function VerifyEmailPage() {
  const router = useRouter()
  const params = useSearchParams()
  const token = params.get("token") || ""
  const email = params.get("email") || ""
  const notice = params.get("notice") || ""
  const [loading, setLoading] = useState(Boolean(token))
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState("")
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest<{ success: true; message: string }>("/api/auth/verify-email", { method: "POST", body: { token } })
      .then(() => { if (active) setVerified(true) })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Verification link is invalid or expired.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  const resend = async () => {
    if (!email) {
      setError("Open this page using the email address used during registration, or return to sign in.")
      return
    }
    setResending(true)
    setError("")
    try {
      await apiRequest("/api/auth/resend-verification", { method: "POST", body: { email } })
      setResent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to request a new verification link.")
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          {verified ? <CheckCircle className="w-7 h-7 text-emerald-600" /> : <Mail className="w-7 h-7 text-blue-600" />}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{verified ? "Email verified" : loading ? "Verifying your email" : "Verify your email address"}</h1>
        <p className="mt-2 text-sm text-gray-500">
          {verified
            ? "Your email address is confirmed. You can now sign in securely."
            : loading
              ? "Please wait while we validate your single-use verification link."
              : "Use the secure link sent to your registered email address. Verification codes are not used by this account flow."}
        </p>
        {email && <p className="mt-3 text-sm font-semibold text-gray-800">{email}</p>}
        {notice && !verified && <Alert variant="info" className="mt-4 text-left">{notice}</Alert>}
        {error && <Alert variant="error" className="mt-4 text-left">{error}</Alert>}
        {resent && <Alert variant="success" className="mt-4 text-left">If this account is pending verification, a new link has been sent.</Alert>}
        {!token && !verified && (
          <Button className="w-full mt-5" onClick={resend} loading={resending} disabled={!email || resending}>
            Resend verification link
          </Button>
        )}
        {verified && <Button className="w-full mt-5" onClick={() => router.push("/auth/login")}>Continue to sign in</Button>}
        <p className="mt-5 text-xs text-gray-400 flex items-center justify-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Secure email verification</p>
        <Link href="/auth/login" className="inline-block mt-4 text-sm text-blue-600 hover:text-blue-700">Back to sign in</Link>
      </div>
    </div>
  )
}
