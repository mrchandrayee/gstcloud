"use client"
import Link from "next/link"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/feedback/alert"
import { ProgressBar } from "@/components/ui/progress"
import { MOCK_PROD_APP, MOCK_SANDBOX_GSTINS, MOCK_API_LOGS, MOCK_CREDENTIALS } from "@/lib/mock/developer"
import { Check, XCircle, Rocket, FileText, ArrowRight } from "lucide-react"

const checklist = [
  { id: "sandbox_reg",    label: "Sandbox registration complete",         done: true },
  { id: "test_gstin",     label: "At least 1 test GSTIN added",           done: MOCK_SANDBOX_GSTINS.length > 0 },
  { id: "api_calls",      label: "10+ successful sandbox API calls",       done: MOCK_API_LOGS.filter((l) => l.statusCode < 300).length >= 10 },
  { id: "irn_tested",     label: "IRN generation tested successfully",     done: MOCK_API_LOGS.some((l) => l.endpoint.includes("/invoice/generate") && l.statusCode === 200) },
  { id: "gstin_tested",   label: "GSTIN lookup API tested",               done: MOCK_API_LOGS.some((l) => l.endpoint.includes("/gstin/") && l.statusCode === 200) },
  { id: "kyc_docs",       label: "KYC documents uploaded",                done: !!MOCK_PROD_APP.gstCertificateUrl },
  { id: "spoc",           label: "SPOC contact details added",            done: !!MOCK_PROD_APP.primarySpocEmail },
  { id: "static_ips",     label: "Static IP address(es) configured",      done: MOCK_PROD_APP.staticIps.length > 0 },
  { id: "test_report",    label: "API test report uploaded",              done: !!MOCK_PROD_APP.testReportUrl },
]

const STATUS_CFG: Record<string, { label: string; variant: "default" | "warning" | "info" | "success" | "error" | "navy" }> = {
  not_started:              { label: "Not Started",             variant: "default" },
  draft:                    { label: "Draft",                   variant: "default" },
  submitted:                { label: "Submitted",               variant: "info"    },
  under_review:             { label: "Under Review",            variant: "warning" },
  additional_info_required: { label: "Info Required",           variant: "error"   },
  approved:                 { label: "Approved",                variant: "success" },
  rejected:                 { label: "Rejected",                variant: "error"   },
}

const TIMELINE = [
  { label: "Application Created",  date: MOCK_PROD_APP.createdAt.slice(0, 10),   done: true },
  { label: "Submitted for Review", date: MOCK_PROD_APP.submittedAt?.slice(0, 10), done: !!MOCK_PROD_APP.submittedAt },
  { label: "Documents Verified",   date: null,                                    done: false },
  { label: "Technical Review",     date: null,                                    done: false },
  { label: "Approved / Rejected",  date: null,                                    done: false },
]

export default function ProductionPage() {
  const doneCount = checklist.filter((c) => c.done).length
  const pct = Math.round((doneCount / checklist.length) * 100)
  const appStatus = MOCK_PROD_APP.status
  const statusCfg = STATUS_CFG[appStatus]
  const hasApp = appStatus !== "not_started"

  return (
    <DeveloperLayout breadcrumbs={[{ label: "Dashboard", href: "/developer/dashboard" }, { label: "Production Access" }]}>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Production Access</h1>
          <p className="text-sm text-gray-500 mt-0.5">Apply for live GSTN and IRP API access</p>
        </div>
        {hasApp ? (
          <Badge variant={statusCfg.variant} className="text-sm px-3 py-1">{statusCfg.label}</Badge>
        ) : (
          <Button size="sm" disabled={pct < 100} asChild={pct === 100}>
            {pct === 100 ? (
              <Link href="/developer/production/apply">
                <Rocket className="w-4 h-4" />Apply for Production
              </Link>
            ) : (
              <span><Rocket className="w-4 h-4" />Complete Checklist First</span>
            )}
          </Button>
        )}
      </div>

      <Alert variant="error" className="mb-5">
        <strong>Important:</strong> Production access enables real GST API calls. IRNs generated in Production are legally binding tax documents.
        IAPFSAI does not simulate or mock Production responses.
      </Alert>

      {/* Application status */}
      {hasApp && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Application Status</h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 font-mono">{MOCK_PROD_APP.referenceNumber}</span>
              <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
            </div>
          </div>

          {/* Timeline */}
          <div className="flex items-start gap-0 mb-5">
            {TIMELINE.map((step, i) => (
              <div key={step.label} className="flex items-start flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 text-xs font-bold ${step.done ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-gray-300 text-gray-400"}`}>
                    {step.done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                  </div>
                  <div className="mt-1.5 text-center w-20">
                    <p className="text-xs text-gray-700 font-medium leading-tight">{step.label}</p>
                    {step.date && <p className="text-xs text-gray-400 mt-0.5">{step.date}</p>}
                  </div>
                </div>
                {i < TIMELINE.length - 1 && (
                  <div className={`flex-1 h-0.5 mt-3.5 mx-1 ${step.done ? "bg-blue-600" : "bg-gray-200"}`} />
                )}
              </div>
            ))}
          </div>

          {appStatus === "under_review" && (
            <Alert variant="info">
              Your application is being reviewed by IAPFSAI. Typical review time is 3–5 business days.
              You will be notified at <strong>{MOCK_PROD_APP.primarySpocEmail}</strong>.
            </Alert>
          )}

          <div className="flex gap-2 mt-4">
            <Button size="sm" variant="outline" asChild>
              <Link href="/developer/production/status">View Full Application</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Readiness checklist */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Production Readiness Checklist</h2>
          <span className="text-sm font-medium text-gray-500">{doneCount}/{checklist.length}</span>
        </div>
        <ProgressBar value={pct} color={pct === 100 ? "green" : pct >= 60 ? "blue" : "amber"} size="sm" className="mb-4" showLabel />
        <div className="space-y-2">
          {checklist.map((item) => (
            <div key={item.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
              {item.done ? (
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-white" />
                </div>
              ) : (
                <div className="w-5 h-5 border-2 border-gray-300 rounded-full shrink-0" />
              )}
              <span className={`text-sm flex-1 ${item.done ? "text-gray-500 line-through decoration-gray-300" : "text-gray-800"}`}>
                {item.label}
              </span>
              {!item.done && (
                <Button size="xs" variant="ghost" className="text-blue-600 shrink-0">
                  Complete <ArrowRight className="w-3 h-3" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      {!hasApp && (
        <div className="bg-gradient-to-br from-[#1E3A5F] to-blue-800 rounded-2xl p-6 text-white">
          <h3 className="text-lg font-bold mb-1">Ready to go live?</h3>
          <p className="text-blue-200 text-sm mb-4">
            {pct === 100
              ? "All requirements met. Submit your application to get production access."
              : `Complete ${checklist.length - doneCount} more requirement${checklist.length - doneCount > 1 ? "s" : ""} to unlock production access.`}
          </p>
          <Button
            variant="outline"
            className="border-white/30 text-white hover:bg-white/10"
            disabled={pct < 100}
            asChild={pct === 100}
          >
            {pct === 100 ? (
              <Link href="/developer/production/apply">
                <Rocket className="w-4 h-4" />Start Application
              </Link>
            ) : (
              <span><Rocket className="w-4 h-4" />Complete Checklist First ({pct}%)</span>
            )}
          </Button>
        </div>
      )}
    </DeveloperLayout>
  )
}
