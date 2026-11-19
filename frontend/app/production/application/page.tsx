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
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Upload,
  Plus,
  Trash2,
  FileText,
  Building2,
  ArrowRight,
} from "lucide-react"

export default function ProductionApplicationWizardPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    orgName: "ACME Technologies Private Limited",
    gstin: "27AABCU9603R1ZM",
    pan: "AABCU9603R",
    spocPrimaryName: "Chandrayee Singh",
    spocPrimaryEmail: "chandrayee@acmetech.com",
    spocPrimaryPhone: "9876543210",
    spocSecondaryName: "Rajesh Sharma",
    spocSecondaryEmail: "rajesh@acmetech.com",
    spocSecondaryPhone: "9876543211",
  })

  const [staticIps, setStaticIps] = useState(["103.21.244.15", "103.21.244.16"])
  const [newIp, setNewIp] = useState("")
  const [otp, setOtp] = useState("")
  const [refId, setRefId] = useState("PROD-APP-2025-99201")

  const handleAddIp = () => {
    if (!newIp) return
    if (staticIps.length >= 4) {
      toast("error", "Limit Reached", "Maximum 4 static IPs allowed.")
      return
    }
    setStaticIps([...staticIps, newIp])
    setNewIp("")
  }

  const handleRemoveIp = (idx: number) => {
    setStaticIps(staticIps.filter((_, i) => i !== idx))
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "Production Access", href: "/production" },
            { label: "Production Application Wizard" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          {/* Header */}
          <div className="mb-6 border-b pb-4">
            <h1 className="text-xl font-bold text-slate-900">Government Production Access Application</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Step {step} of 8 — Submit official KYC and static IP whitelist for NIC IRP live provisioning.
            </p>
          </div>

          {/* STEP 1: USER INFO */}
          {step === 1 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 1 — Entity Registration Summary</h2>
              <div className="bg-slate-50 border rounded-xl p-4 divide-y">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Legal Name:</span>
                  <span className="font-semibold text-slate-800">{formData.orgName}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">Corporate GSTIN:</span>
                  <span className="font-mono font-bold text-blue-600">{formData.gstin}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-500">PAN:</span>
                  <span className="font-mono font-bold text-slate-800">{formData.pan}</span>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={() => setStep(2)}>
                  Continue to KYC <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: KYC UPLOADS */}
          {step === 2 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 2 — KYC Document Attachments</h2>
              <div className="space-y-3">
                {[
                  { label: "GST Certificate (REG-06) *", filename: "gst_certificate_acme_reg06.pdf" },
                  { label: "Company Permanent Account Number (PAN) *", filename: "pan_card_incorporation.pdf" },
                  { label: "Certificate of Incorporation (MCA) *", filename: "mca_incorporation_cert.pdf" },
                ].map((doc, i) => (
                  <div key={i} className="p-3 border rounded-xl flex items-center justify-between bg-slate-50">
                    <div>
                      <p className="font-semibold text-slate-800">{doc.label}</p>
                      <p className="text-[11px] text-emerald-600 flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3 h-3" /> {doc.filename} (Uploaded)
                      </p>
                    </div>
                    <Button variant="outline" size="sm" className="h-7 text-[11px]">
                      Change File
                    </Button>
                  </div>
                ))}
              </div>
              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={() => setStep(3)}>
                  Continue to SPOC <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: SPOC */}
          {step === 3 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 3 — Technical SPOC Contacts</h2>
              <div className="p-4 border rounded-xl space-y-3">
                <h3 className="font-bold text-slate-800">Primary Technical SPOC</h3>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={formData.spocPrimaryName}
                    onChange={(e) => setFormData({ ...formData, spocPrimaryName: e.target.value })}
                    className="px-3 py-1.5 border rounded-lg"
                    placeholder="Name"
                  />
                  <input
                    type="email"
                    value={formData.spocPrimaryEmail}
                    onChange={(e) => setFormData({ ...formData, spocPrimaryEmail: e.target.value })}
                    className="px-3 py-1.5 border rounded-lg"
                    placeholder="Email"
                  />
                  <input
                    type="tel"
                    value={formData.spocPrimaryPhone}
                    onChange={(e) => setFormData({ ...formData, spocPrimaryPhone: e.target.value })}
                    className="px-3 py-1.5 border rounded-lg"
                    placeholder="Phone"
                  />
                </div>
              </div>

              <div className="p-4 border rounded-xl space-y-3">
                <h3 className="font-bold text-slate-800">Secondary Technical SPOC (Optional)</h3>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={formData.spocSecondaryName}
                    onChange={(e) => setFormData({ ...formData, spocSecondaryName: e.target.value })}
                    className="px-3 py-1.5 border rounded-lg"
                    placeholder="Name"
                  />
                  <input
                    type="email"
                    value={formData.spocSecondaryEmail}
                    onChange={(e) => setFormData({ ...formData, spocSecondaryEmail: e.target.value })}
                    className="px-3 py-1.5 border rounded-lg"
                    placeholder="Email"
                  />
                  <input
                    type="tel"
                    value={formData.spocSecondaryPhone}
                    onChange={(e) => setFormData({ ...formData, spocSecondaryPhone: e.target.value })}
                    className="px-3 py-1.5 border rounded-lg"
                    placeholder="Phone"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(2)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={() => setStep(4)}>
                  Continue to Static IPs <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: STATIC IPS */}
          {step === 4 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 4 — Static IP Whitelist (1 to 4 Allowed)</h2>
              <p className="text-slate-500">Government NIC firewalls enforce strict static IP verification.</p>

              <div className="space-y-2">
                {staticIps.map((ip, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 border rounded-lg font-mono">
                    <span className="font-bold text-slate-800">{ip}</span>
                    <button onClick={() => handleRemoveIp(idx)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {staticIps.length < 4 && (
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newIp}
                    onChange={(e) => setNewIp(e.target.value)}
                    placeholder="e.g. 103.21.244.17"
                    className="flex-1 px-3 py-1.5 border rounded-lg font-mono text-xs"
                  />
                  <Button size="sm" onClick={handleAddIp} className="text-xs bg-slate-900 text-white">
                    Add IP
                  </Button>
                </div>
              )}

              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(3)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={() => setStep(5)}>
                  Continue to Test Report <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 5: TEST REPORT */}
          {step === 5 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 5 — Sandbox Test Verification Report</h2>
              <div className="p-4 border-2 border-dashed border-emerald-300 rounded-xl bg-emerald-50/50 flex items-center justify-between">
                <div>
                  <p className="font-bold text-emerald-900">Sandbox Audit Suite: PASSED (100%)</p>
                  <p className="text-emerald-700 text-[11px]">Report #TR-2025-00129 Generated Automatically</p>
                </div>
                <span className="text-emerald-700 font-bold px-2 py-1 bg-white rounded border border-emerald-200">
                  Ready for Submission
                </span>
              </div>
              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(4)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={() => setStep(6)}>
                  Review Application <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 6: REVIEW */}
          {step === 6 && (
            <div className="space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900">Step 6 — Final Application Review</h2>
              <div className="bg-slate-50 border rounded-xl p-4 divide-y space-y-1">
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-500">Applicant Legal Entity:</span>
                  <span className="font-bold text-slate-800">{formData.orgName}</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-500">GSTIN:</span>
                  <span className="font-mono font-bold text-blue-600">{formData.gstin}</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-500">Primary SPOC:</span>
                  <span className="font-medium text-slate-800">{formData.spocPrimaryName} ({formData.spocPrimaryEmail})</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-500">Static IPs Whitelisted:</span>
                  <span className="font-mono font-medium text-slate-800">{staticIps.join(", ")}</span>
                </div>
              </div>
              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(5)}>Back</Button>
                <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={() => setStep(7)}>
                  Authorize via Signatory OTP <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 7: OTP */}
          {step === 7 && (
            <div className="text-center py-4 space-y-4">
              <h2 className="text-base font-bold text-slate-900">Step 7 — Legal Signatory OTP Confirmation</h2>
              <p className="text-xs text-slate-600">Enter OTP sent to registered signatory for {formData.gstin}</p>
              <div className="py-2">
                <OTPInput length={6} onComplete={(v) => { setOtp(v); setStep(8); }} />
              </div>
              <div className="pt-4 flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(6)} className="text-xs">Back</Button>
                <Button size="sm" className="bg-emerald-600 text-white text-xs font-semibold px-5" onClick={() => setStep(8)}>
                  Sign & Submit Application
                </Button>
              </div>
            </div>
          )}

          {/* STEP 8: SUBMITTED */}
          {step === 8 && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Application Submitted to GSTN / NIC</h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Your application reference ID is <span className="font-mono font-bold text-slate-800">{refId}</span>. The review turnaround takes approximately 24-48 business hours.
              </p>

              <div className="pt-4 flex justify-center gap-3">
                <Link href="/production/status">
                  <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold px-5">
                    Track Review Status →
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
