"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  KeyRound,
  ShieldCheck,
  Search,
  Sparkles,
  ArrowRight,
} from "lucide-react"

export default function AddGSTINPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [step, setStep] = useState(1)
  const [gstinInput, setGstinInput] = useState("27AABCU9603R1ZM")
  const [fetching, setFetching] = useState(false)
  const [fetchedDetails, setFetchedDetails] = useState({
    legalName: "ACME Technologies Private Limited",
    tradeName: "ACME Tech",
    gstStatus: "Active",
    registrationType: "Regular",
    state: "Maharashtra",
    stateCode: "27",
    address: "Plot 42, MIDC Industrial Area, Andheri East, Mumbai 400093",
    pan: "AABCU9603R",
  })
  const [signatory, setSignatory] = useState({
    email: "signatory@acmetech.com",
    mobile: "9876543210",
  })
  const [otp, setOtp] = useState("")
  const [integration, setIntegration] = useState({
    userType: "Taxpayer",
    displayName: "ACME Mumbai HQ",
    type: "GSP",
    environment: "production",
  })

  const handleFetchGSTIN = () => {
    if (gstinInput.length !== 15) {
      toast("error", "Invalid GSTIN", "GSTIN must be exactly 15 characters.")
      return
    }
    setFetching(true)
    setTimeout(() => {
      setFetching(false)
      setStep(2)
      toast("success", "GSTIN Verified", "Entity records retrieved from Government GSTN registry.")
    }, 800)
  }

  const handleComplete = () => {
    toast("success", "GSTIN Registered", `${gstinInput} successfully registered and ready for e-invoice generation.`)
    router.push("/gstins")
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "GSTIN Management", href: "/gstins" },
            { label: "Onboard New GSTIN" },
          ]}
        />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Onboard New GSTIN</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Verify taxpayer entity via GSTN OTP and authorize automated IRP e-invoice issuance.
            </p>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            {["GSTIN", "Details", "Signatory", "OTP", "Integration", "Review"].map((label, idx) => {
              const num = idx + 1
              const isActive = step === num
              const isPast = step > num
              return (
                <div key={label} className="flex items-center">
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        isPast
                          ? "bg-emerald-600 text-white"
                          : isActive
                          ? "bg-blue-600 text-white ring-2 ring-blue-100"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {isPast ? <CheckCircle2 className="w-3.5 h-3.5" /> : num}
                    </div>
                    <span className={`font-semibold hidden sm:inline ${isActive ? "text-blue-600" : "text-slate-500"}`}>
                      {label}
                    </span>
                  </div>
                  {idx < 5 && <div className={`h-0.5 w-4 sm:w-10 mx-2 ${isPast ? "bg-emerald-600" : "bg-slate-200"}`} />}
                </div>
              )
            })}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">Step 1 — Enter Taxpayer GSTIN</h2>
              <p className="text-xs text-slate-500">
                Enter the 15-character Goods and Services Taxpayer Identification Number to query live GSTN records.
              </p>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  15-Character GSTIN *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={15}
                    value={gstinInput}
                    onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
                    placeholder="27AABCU9603R1ZM"
                    className="w-full px-4 py-2.5 font-mono text-base font-bold tracking-wider border rounded-lg focus:ring-2 focus:ring-blue-600 uppercase"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Format: 2-digit state code + 10-digit PAN + 1 entity code + Z + 1 checksum character.
                </p>
              </div>

              <div className="pt-4 flex justify-end">
                <Button
                  onClick={handleFetchGSTIN}
                  disabled={fetching}
                  className="bg-blue-600 text-white flex items-center gap-1.5 text-xs font-semibold px-5"
                >
                  {fetching ? (
                    "Querying GSTN..."
                  ) : (
                    <>
                      <span>Fetch GSTIN Details</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Step 2 — Verify GSTN Registry Record</h2>
                  <p className="text-xs text-slate-500">Live verified information retrieved from GST portal.</p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-semibold">
                  ✓ Verified Active
                </span>
              </div>

              <div className="bg-slate-50 border rounded-xl p-4 divide-y divide-slate-200 text-xs">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">GSTIN:</span>
                  <span className="font-mono font-bold text-blue-600">{gstinInput}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Legal Name:</span>
                  <span className="font-semibold text-slate-800">{fetchedDetails.legalName}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Trade Name:</span>
                  <span className="font-semibold text-slate-800">{fetchedDetails.tradeName}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">State:</span>
                  <span className="font-medium text-slate-800">{fetchedDetails.state} ({fetchedDetails.stateCode})</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Registered Address:</span>
                  <span className="text-slate-700 text-right max-w-sm">{fetchedDetails.address}</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)} className="text-xs">
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Re-enter GSTIN
                </Button>
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold" onClick={() => setStep(3)}>
                  Confirm & Add Signatory <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">Step 3 — Authorized Signatory Information</h2>
              <p className="text-xs text-slate-500">Enter signatory contact details where GSTN 2FA OTP will be delivered.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Signatory Email *</label>
                  <input
                    type="email"
                    value={signatory.email}
                    onChange={(e) => setSignatory({ ...signatory, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Signatory Mobile *</label>
                  <input
                    type="tel"
                    value={signatory.mobile}
                    onChange={(e) => setSignatory({ ...signatory, mobile: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(2)} className="text-xs">
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back
                </Button>
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold" onClick={() => setStep(4)}>
                  Dispatch GSTN OTP <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Step 4 — Verify Signatory OTP</h2>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Enter the 6-digit verification code sent to <span className="font-semibold text-slate-800">{signatory.mobile}</span> and <span className="font-semibold text-slate-800">{signatory.email}</span>.
              </p>

              <div className="py-2">
                <OTPInput length={6} onComplete={(v) => setOtp(v)} />
                <p className="text-xs text-slate-400 mt-2">Test OTP: Enter any 6 digits (e.g. 123456)</p>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(3)} className="text-xs">
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back
                </Button>
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold" onClick={() => setStep(5)}>
                  Verify OTP & Configure <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 5 */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">Step 5 — Integration Configuration</h2>
              <p className="text-xs text-slate-500">Configure how this GSTIN interacts with your developer workspace.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Display Alias / Nickname</label>
                  <input
                    type="text"
                    value={integration.displayName}
                    onChange={(e) => setIntegration({ ...integration, displayName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Environment Tier</label>
                  <select
                    value={integration.environment}
                    onChange={(e) => setIntegration({ ...integration, environment: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
                  >
                    <option value="production">Live Production (NIC / IRP)</option>
                    <option value="sandbox">Sandbox Test Simulator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Authorized GSP Gateway</label>
                  <select
                    value={integration.type}
                    onChange={(e) => setIntegration({ ...integration, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
                  >
                    <option value="GSP">IRIS Business Services Limited (GSP)</option>
                    <option value="NSDL">NSDL e-Governance Infrastructure</option>
                    <option value="Cygnet">Cygnet Infotech Private Limited</option>
                    <option value="WeP">WeP Solutions Ltd</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Access Session Duration</label>
                  <select className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white">
                    <option>30 Days (Recommended)</option>
                    <option>15 Days</option>
                    <option>7 Days</option>
                    <option>24 Hours</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(4)} className="text-xs">
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back
                </Button>
                <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold" onClick={() => setStep(6)}>
                  Review Configuration <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 6 */}
          {step === 6 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">Step 6 — Review & Authorize</h2>
              <p className="text-xs text-slate-500">Confirm all details before activating the GSTIN API connection.</p>

              <div className="bg-slate-50 border rounded-xl p-4 divide-y divide-slate-200 text-xs">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">GSTIN:</span>
                  <span className="font-mono font-bold text-blue-600">{gstinInput}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Trade Name:</span>
                  <span className="font-semibold text-slate-800">{fetchedDetails.tradeName}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">State / Region:</span>
                  <span className="font-semibold text-slate-800">{fetchedDetails.state}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Environment:</span>
                  <span className="font-bold text-emerald-700 uppercase">{integration.environment}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">GSP Gateway:</span>
                  <span className="font-semibold text-slate-800">{integration.type}</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(5)} className="text-xs">
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back
                </Button>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5" onClick={handleComplete}>
                  Activate & Save GSTIN
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
