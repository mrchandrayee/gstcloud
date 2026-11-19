"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { CheckCircle2, AlertTriangle, ShieldCheck, ArrowRight, FileCheck, ExternalLink } from "lucide-react"

export default function ProductionReadinessPage() {
  const checklist = [
    { title: "Sandbox Registration Completed", desc: "Test organization setup & initial keys generated", done: true },
    { title: "Test GSTIN Authorized", desc: "At least one sandbox dummy or valid test GSTIN linked", done: true },
    { title: "API Integration Tested", desc: "Successful generation of mock IRN, signed QR & cancellation", done: true },
    { title: "Test Audit Report Generated", desc: "Sandbox test validation report ready for submission", done: true },
    { title: "GST Certificate Uploaded", desc: "Form GST REG-06 verified", done: true },
    { title: "Organisation KYC Verified", desc: "Company PAN and incorporation certificate verified", done: true },
    { title: "Authorized SPOC Nominated", desc: "Primary and secondary technical point of contact", done: true },
    { title: "Static Public IP Configured", desc: "Up to 4 fixed static public IPs for firewall whitelisting", done: true },
  ]

  const completedCount = checklist.filter((i) => i.done).length
  const progressPercent = Math.round((completedCount / checklist.length) * 100)

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "Production Access Readiness" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Production Access & Onboarding</h1>
            <p className="text-sm text-slate-500 mt-1">
              Verify compliance prerequisites to unlock live Government NIC IRP API access.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/production/status">
              <Button variant="outline" size="sm" className="text-xs font-semibold">
                Track Application Status
              </Button>
            </Link>
            <Link href="/production/application">
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
                Start Production Application <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Readiness Score Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Production Readiness Score</h2>
              <p className="text-xs text-slate-500">{completedCount} of {checklist.length} prerequisites verified</p>
            </div>
            <span className="text-2xl font-black text-emerald-600">{progressPercent}%</span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {progressPercent === 100 && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                All prerequisites met! You are fully qualified to submit your production application.
              </span>
              <Link href="/production/application">
                <Button size="sm" className="bg-emerald-600 text-white text-xs font-semibold h-7">
                  Apply Now
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Checklist Grid */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Statutory & Technical Checklist</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {checklist.map((item, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{item.title}</p>
                    <p className="text-[11px] text-slate-500">{item.desc}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Ready
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
