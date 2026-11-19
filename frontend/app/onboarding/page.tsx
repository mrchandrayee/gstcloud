"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Building2, CheckCircle2, ChevronRight, ChevronLeft, ShieldCheck, KeyRound, Sparkles, FileText, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"

export default function OnboardingPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    orgName: "ACME Technologies Private Limited",
    orgType: "Private Limited",
    businessEmail: "developer@acmetech.com",
    mobile: "9876543210",
    website: "https://acmetech.com",
    state: "Maharashtra",
    userType: "taxpayer",
    gstin: "27AABCU9603R1ZM",
    tradeName: "ACME Tech",
    legalName: "ACME Technologies Private Limited",
    regEmail: "accounts@acmetech.com",
    regMobile: "9876543210",
    integrationType: "GSP",
  })
  const [otp, setOtp] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const steps = [
    { id: 1, title: "Organization" },
    { id: 2, title: "User Type" },
    { id: 3, title: "GSTIN Details" },
    { id: 4, title: "Signatory OTP" },
    { id: 5, title: "Integration" },
    { id: 6, title: "Review" },
  ]

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1)
    } else {
      setIsSubmitting(true)
      setTimeout(() => {
        setIsSubmitting(false)
        toast("success", "Onboarding Complete!", "Your enterprise organization and primary GSTIN are configured.")
        router.push("/dashboard")
      }, 1000)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">
              IA
            </div>
            <span className="font-bold text-xl text-slate-900">IAPFSAI GST</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Enterprise Onboarding Setup</h1>
          <p className="text-sm text-slate-600 mt-1">
            Complete your GSTIN registration and API environment credentials setup.
          </p>
        </div>

        {/* Stepper Progress */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between">
            {steps.map((s, idx) => (
              <div key={s.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                      currentStep > s.id
                        ? "bg-emerald-600 text-white"
                        : currentStep === s.id
                        ? "bg-blue-600 text-white ring-4 ring-blue-100"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {currentStep > s.id ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                  </div>
                  <span
                    className={`text-[11px] mt-1 hidden sm:block ${
                      currentStep === s.id ? "font-semibold text-blue-600" : "text-slate-500"
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={`h-0.5 w-6 sm:w-12 mx-1 sm:mx-2 ${
                      currentStep > s.id ? "bg-emerald-600" : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          {currentStep === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Step 1 — Organization Information</h2>
              <p className="text-xs text-slate-500">Provide legal entity credentials for GST API licensing.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Company Legal Name</label>
                  <input
                    type="text"
                    value={formData.orgName}
                    onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Entity Type</label>
                  <select
                    value={formData.orgType}
                    onChange={(e) => setFormData({ ...formData, orgType: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
                  >
                    <option>Private Limited</option>
                    <option>Public Limited</option>
                    <option>Partnership / LLP</option>
                    <option>Sole Proprietorship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Official Business Email</label>
                  <input
                    type="email"
                    value={formData.businessEmail}
                    onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Registered Phone</label>
                  <input
                    type="text"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">State of Incorporation</label>
                  <select
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
                  >
                    <option>Maharashtra (27)</option>
                    <option>Karnataka (29)</option>
                    <option>Delhi (07)</option>
                    <option>Gujarat (24)</option>
                    <option>Tamil Nadu (33)</option>
                    <option>Telangana (36)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Corporate Website</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Step 2 — API Integration User Type</h2>
              <p className="text-xs text-slate-500">Determine your operational permissions and GSTN quota tier.</p>

              <div className="space-y-3 pt-2">
                {[
                  {
                    id: "taxpayer",
                    title: "Taxpayer Direct",
                    desc: "Connecting your own ERP or accounting software for your registered corporate GSTINs.",
                  },
                  {
                    id: "intermediary",
                    title: "Intermediary / ASP Software Partner",
                    desc: "Software vendor or consultant providing e-invoicing capabilities across multiple independent client GSTINs.",
                  },
                  {
                    id: "ecommerce_operator",
                    title: "E-Commerce Marketplace Operator",
                    desc: "Managing transactional TCS, marketplace vendor billing, and automated seller e-invoicing pipelines.",
                  },
                ].map((type) => (
                  <div
                    key={type.id}
                    onClick={() => setFormData({ ...formData, userType: type.id })}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      formData.userType === type.id
                        ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-sm text-slate-900">{type.title}</h3>
                      <input
                        type="radio"
                        checked={formData.userType === type.id}
                        onChange={() => setFormData({ ...formData, userType: type.id })}
                        className="text-blue-600"
                      />
                    </div>
                    <p className="text-xs text-slate-600">{type.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Step 3 — Primary GSTIN Details</h2>
              <p className="text-xs text-slate-500">Enter your 15-character Goods and Services Tax Identification Number.</p>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">15-Digit GSTIN *</label>
                  <input
                    type="text"
                    maxLength={15}
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2.5 font-mono text-sm tracking-wider font-semibold border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                  <p className="text-[11px] text-emerald-600 font-medium mt-1">✓ Valid GSTIN checksum format detected.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Trade Name</label>
                    <input
                      type="text"
                      value={formData.tradeName}
                      onChange={(e) => setFormData({ ...formData, tradeName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Legal Name</label>
                    <input
                      type="text"
                      value={formData.legalName}
                      onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Signatory Email</label>
                    <input
                      type="email"
                      value={formData.regEmail}
                      onChange={(e) => setFormData({ ...formData, regEmail: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Signatory Mobile</label>
                    <input
                      type="tel"
                      value={formData.regMobile}
                      onChange={(e) => setFormData({ ...formData, regMobile: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Step 4 — Signatory OTP Verification</h2>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                GSTN has sent an OTP to the authorized signatory of <span className="font-semibold text-slate-900">{formData.gstin}</span> (Ending in •••• 3210).
              </p>

              <div className="py-4">
                <OTPInput length={6} onComplete={(v) => setOtp(v)} />
                <p className="text-xs text-slate-400 mt-2">Test OTP: Enter any 6 digits (e.g. 123456)</p>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg max-w-sm mx-auto text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>GSTIN Portal API consent pre-verified for e-invoicing.</span>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Step 5 — Integration Channel / Protocol</h2>
              <p className="text-xs text-slate-500">Select how your backend systems will exchange e-invoice payloads.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {[
                  { id: "GSP", title: "Direct GSP Gateway", desc: "Government GSP tunnel with sub-40ms signed payload response." },
                  { id: "ASP", title: "ASP REST APIs", desc: "Simplified JSON developer endpoints with auto-validation and webhooks." },
                  { id: "ERP", title: "ERP Connector", desc: "Pre-built connectors for SAP, Oracle, Tally, Zoho, and MS Dynamics." },
                  { id: "CUSTOM", title: "Custom Webhook Queue", desc: "Batch asynchronous streaming for ultra-high transaction volume." },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setFormData({ ...formData, integrationType: item.id })}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      formData.integrationType === item.id
                        ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm text-slate-900">{item.title}</span>
                      <input
                        type="radio"
                        checked={formData.integrationType === item.id}
                        onChange={() => setFormData({ ...formData, integrationType: item.id })}
                        className="text-blue-600"
                      />
                    </div>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Step 6 — Review & Confirmation</h2>
              <p className="text-xs text-slate-500">Verify your enterprise details before generating API credentials.</p>

              <div className="bg-slate-50 border rounded-xl p-4 divide-y divide-slate-200 text-xs">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Legal Entity:</span>
                  <span className="font-semibold text-slate-800">{formData.orgName}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Primary GSTIN:</span>
                  <span className="font-mono font-bold text-blue-600">{formData.gstin}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Trade Name:</span>
                  <span className="font-semibold text-slate-800">{formData.tradeName}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Integration Type:</span>
                  <span className="font-semibold text-slate-800">{formData.integrationType} ({formData.userType})</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Contact:</span>
                  <span className="font-semibold text-slate-800">{formData.businessEmail} | {formData.mobile}</span>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Your Sandbox Client ID and Client Secret will be generated immediately upon confirmation.</span>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1 || isSubmitting}
              className="flex items-center gap-1.5 text-xs font-semibold"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>

            <Button
              onClick={handleNext}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 text-xs font-semibold px-5"
            >
              {isSubmitting ? (
                "Initializing Environment..."
              ) : currentStep === 6 ? (
                <>
                  <span>Complete Setup & Launch</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
