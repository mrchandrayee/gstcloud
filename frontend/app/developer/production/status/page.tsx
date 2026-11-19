"use client"
import Link from "next/link"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/feedback/alert"
import { MOCK_PROD_APP } from "@/lib/mock/developer"
import { Check, Clock, FileText, Download } from "lucide-react"

const timeline = [
  { label: "Application Created", date: MOCK_PROD_APP.createdAt.slice(0, 16).replace("T", " "), done: true, note: "Application form completed" },
  { label: "Submitted for Review", date: MOCK_PROD_APP.submittedAt?.slice(0, 16).replace("T", " "), done: !!MOCK_PROD_APP.submittedAt, note: "All documents uploaded and confirmed" },
  { label: "Documents Verified", date: null, done: false, note: "Verifying KYC documents" },
  { label: "Technical Review", date: null, done: false, note: "API test activity and integration review" },
  { label: "Final Decision", date: null, done: false, note: "Approval or rejection with remarks" },
]

export default function ProductionStatusPage() {
  const app = MOCK_PROD_APP

  return (
    <DeveloperLayout breadcrumbs={[
      { label: "Dashboard", href: "/developer/dashboard" },
      { label: "Production", href: "/developer/production" },
      { label: "Application Status" },
    ]}>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Production Application</h1>
          <p className="text-sm text-gray-500 font-mono mt-0.5">{app.referenceNumber}</p>
        </div>
        <Badge variant="warning" className="text-sm px-3 py-1">Under Review</Badge>
      </div>

      <Alert variant="info" className="mb-5">
        Your application is under review. IAPFSAI will notify you at <strong>{app.primarySpocEmail}</strong> when a decision is made.
        Typical review time is 3–5 business days from submission.
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Timeline */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">Review Timeline</h2>
          <div className="space-y-5">
            {timeline.map((step, i) => (
              <div key={step.label} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step.done ? "bg-blue-600 border-blue-600" : "bg-white border-gray-300"}`}>
                    {step.done ? <Check className="w-4 h-4 text-white" /> : <span className="text-xs text-gray-400 font-medium">{i + 1}</span>}
                  </div>
                  {i < timeline.length - 1 && <div className={`w-0.5 h-8 mt-1 ${step.done ? "bg-blue-600" : "bg-gray-200"}`} />}
                </div>
                <div className="pt-1">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-semibold ${step.done ? "text-gray-900" : "text-gray-400"}`}>{step.label}</p>
                    {step.date && <span className="text-xs text-gray-400">{step.date}</span>}
                    {!step.done && i === timeline.filter((t) => t.done).length && (
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                        <span className="text-xs text-amber-600 font-medium">In progress</span>
                      </div>
                    )}
                  </div>
                  <p className={`text-xs mt-0.5 ${step.done ? "text-gray-500" : "text-gray-300"}`}>{step.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Application Summary</h3>
            <div className="space-y-2 text-sm">
              {[
                { label: "Organisation", value: app.organisationName },
                { label: "GSTIN", value: app.gstin, mono: true },
                { label: "Type", value: app.integrationType },
                { label: "Test Calls", value: `${app.testCallCount} (${app.testSuccessRate}% success)` },
                { label: "Static IPs", value: `${app.staticIps.length} configured` },
              ].map((r) => (
                <div key={r.label} className="flex gap-2">
                  <span className="text-gray-400 w-24 shrink-0 text-xs">{r.label}</span>
                  <span className={`text-xs font-medium text-gray-900 ${r.mono ? "font-mono" : ""}`}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Documents</h3>
            <div className="space-y-2">
              {[
                { label: "GST Certificate", file: app.gstCertificateUrl },
                { label: "PAN Card", file: app.panCardUrl },
                { label: "Incorporation Cert", file: app.incorporationCertUrl },
                { label: "Test Report", file: app.testReportUrl },
              ].filter((d) => d.file).map((doc) => (
                <div key={doc.label} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs text-gray-700">{doc.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-green-500" />
                    <Button size="xs" variant="ghost"><Download className="w-3 h-3" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DeveloperLayout>
  )
}
