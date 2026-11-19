"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { CheckCircle2, Clock, ShieldCheck, FileText, ArrowRight } from "lucide-react"

export default function ProductionStatusPage() {
  const [application] = useState({
    refId: "PROD-APP-2025-99201",
    submittedDate: "2025-01-14",
    status: "under_review",
    orgName: "ACME Technologies Private Limited",
    gstin: "27AABCU9603R1ZM",
    reviewerNotes: "KYC documents and incorporation credentials verified. NIC IP firewall whitelisting in progress.",
  })

  const timeline = [
    { title: "Application Draft Created", date: "Jan 12, 2025", status: "completed" },
    { title: "KYC & SPOC Submitted", date: "Jan 14, 2025", status: "completed" },
    { title: "GSTN Registry Verification", date: "Jan 15, 2025", status: "completed" },
    { title: "NIC IRP IP Whitelisting Review", date: "In Progress", status: "active" },
    { title: "Production Keys Provisioned", date: "Pending", status: "pending" },
  ]

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "Production Access", href: "/production" },
            { label: "Application Status Tracker" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Application #{application.refId}</h1>
                <StatusBadge status={application.status} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Submitted on {application.submittedDate} · Entity: <span className="font-mono font-bold text-slate-700">{application.gstin}</span>
              </p>
            </div>

            <Link href="/credentials">
              <Button size="sm" variant="outline" className="text-xs font-semibold">
                View Credentials Tab
              </Button>
            </Link>
          </div>

          {/* Reviewer Note */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-600" /> Current Assessment Note from GSTN Desk:
            </p>
            <p className="text-amber-800">{application.reviewerNotes}</p>
          </div>

          {/* Stepper Timeline */}
          <div className="space-y-4 pt-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Review Timeline & Milestones</h2>
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {timeline.map((step, idx) => (
                <div key={idx} className="relative flex items-start gap-4 text-xs">
                  <div
                    className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 bg-white ${
                      step.status === "completed"
                        ? "border-emerald-600 text-emerald-600"
                        : step.status === "active"
                        ? "border-amber-500 text-amber-500 ring-2 ring-amber-100"
                        : "border-slate-300 text-slate-300"
                    }`}
                  >
                    {step.status === "completed" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    )}
                  </div>
                  <div>
                    <p className={`font-semibold ${step.status === "pending" ? "text-slate-400" : "text-slate-900"}`}>
                      {step.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{step.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
