"use client"
import { OTPInput } from "@/components/forms/otp-input"
import { Preview, Section, CodeBlock } from "../_components/preview"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export default function OTPPage() {
  const [otp1, setOtp1] = useState("")
  const [otp2, setOtp2] = useState("")
  const [verified, setVerified] = useState(false)

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">OTP Input</h1>
        <p className="text-gray-500">6-digit OTP with keyboard navigation, auto-focus, and paste support.</p>
      </div>

      <Section title="Default OTP">
        <Preview>
          <div className="flex flex-col items-center gap-5">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700 mb-1">Enter verification code</p>
              <p className="text-xs text-gray-500 mb-4">Sent to <strong>+91 98765 43210</strong></p>
              <OTPInput length={6} value={otp1} onChange={setOtp1} />
              <p className="text-xs text-gray-500 mt-3">
                Type a digit or paste <span className="font-mono bg-gray-100 px-1 rounded">123456</span>
              </p>
            </div>
            <Button size="sm" disabled={otp1.length < 6}>Verify Code</Button>
          </div>
        </Preview>
        <CodeBlock>{`<OTPInput
  length={6}
  value={otp}
  onChange={setOtp}
  onComplete={(val) => verifyOTP(val)}
/>`}</CodeBlock>
      </Section>

      <Section title="With Verification Flow">
        <Preview>
          <div className="flex flex-col items-center gap-5 max-w-sm mx-auto">
            {verified ? (
              <div className="text-center space-y-2">
                <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-base font-semibold text-gray-900">GSTIN Verified</p>
                <p className="text-sm text-gray-500">27AABCU9603R1ZM is now active</p>
                <Button size="sm" variant="outline" onClick={() => { setVerified(false); setOtp2("") }}>
                  Reset
                </Button>
              </div>
            ) : (
              <>
                <OTPInput
                  length={6}
                  value={otp2}
                  onChange={setOtp2}
                  onComplete={() => setVerified(true)}
                />
                <div className="text-center space-y-2">
                  <Button
                    size="sm"
                    disabled={otp2.length < 6}
                    onClick={() => setVerified(true)}
                  >
                    Verify GSTIN
                  </Button>
                  <p className="text-xs text-gray-500">
                    Complete all 6 digits to auto-verify, or enter{" "}
                    <span className="font-mono bg-gray-100 px-1 rounded">123456</span>
                  </p>
                </div>
              </>
            )}
          </div>
        </Preview>
      </Section>

      <Section title="Error State">
        <Preview>
          <div className="flex flex-col items-center gap-3">
            <OTPInput length={6} value="123456" error onChange={() => {}} />
            <p className="text-sm text-red-600">Incorrect OTP. 2 attempts remaining.</p>
            <Button size="sm" variant="outline">Resend OTP</Button>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
