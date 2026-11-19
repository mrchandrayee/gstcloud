"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { ShieldCheck, Check, X, CheckCircle2 } from "lucide-react"

export default function RolesAndPermissionsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()

  const roles = [
    { id: "super_admin", title: "Super Admin", desc: "Full sovereign access across environments and billing." },
    { id: "admin", title: "Org Admin", desc: "Manages GSTINs, team members, and production submissions." },
    { id: "developer", title: "API Developer", desc: "Full control over API keys, sandbox simulator, and logs." },
    { id: "accountant", title: "Accountant / Finance", desc: "Generates e-invoices, cancels IRNs, and downloads audit reports." },
    { id: "viewer", title: "Auditor / Viewer", desc: "Read-only access to view reports and verify generated invoices." },
  ]

  const modules = [
    { id: "dashboard", name: "Dashboard & Stats", super: true, admin: true, dev: true, acc: true, view: true },
    { id: "gstin_view", name: "GSTIN View Details", super: true, admin: true, dev: true, acc: true, view: true },
    { id: "gstin_manage", name: "GSTIN Add / Configure / Remove", super: true, admin: true, dev: false, acc: false, view: false },
    { id: "invoice_create", name: "E-Invoice Generation & IRN", super: true, admin: true, dev: true, acc: true, view: false },
    { id: "invoice_cancel", name: "IRN Cancellation Request", super: true, admin: true, dev: false, acc: true, view: false },
    { id: "api_keys", name: "API Key Generation & Secret Reveal", super: true, admin: true, dev: true, acc: false, view: false },
    { id: "api_logs", name: "Inspect Raw API Request Logs", super: true, admin: true, dev: true, acc: false, view: false },
    { id: "prod_apply", name: "Production Access KYC Submission", super: true, admin: true, dev: false, acc: false, view: false },
    { id: "reports_download", name: "Financial Audit Report Export", super: true, admin: true, dev: true, acc: true, view: true },
    { id: "user_manage", name: "Team Member Invite & Role Changes", super: true, admin: true, dev: false, acc: false, view: false },
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "Administration", href: "/users" }, { label: "Roles & Permissions Matrix" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Roles & Permissions Matrix</h1>
            <p className="text-sm text-slate-500 mt-1">
              Role-based access matrix enforced at gateway API and UI level.
            </p>
          </div>

          <Button size="sm" onClick={() => toast("success", "Permissions Saved")} className="bg-blue-600 text-white text-xs font-semibold">
            Save Permission Matrix
          </Button>
        </div>

        {/* Roles Descriptions Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {roles.map((r) => (
            <div key={r.id} className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm text-xs space-y-1">
              <span className="font-bold text-slate-900 block">{r.title}</span>
              <p className="text-slate-500 text-[11px] leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>

        {/* Matrix Grid Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Module Capabilities by Role</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[11px]">
                  <th className="py-3 px-4">Feature / Permission Scope</th>
                  <th className="py-3 px-4 text-center">Super Admin</th>
                  <th className="py-3 px-4 text-center">Admin</th>
                  <th className="py-3 px-4 text-center">Developer</th>
                  <th className="py-3 px-4 text-center">Accountant</th>
                  <th className="py-3 px-4 text-center">Viewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {modules.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{m.name}</td>
                    <td className="py-3 px-4 text-center">
                      <input type="checkbox" defaultChecked={m.super} disabled className="rounded text-blue-600" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input type="checkbox" defaultChecked={m.admin} className="rounded text-blue-600" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input type="checkbox" defaultChecked={m.dev} className="rounded text-blue-600" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input type="checkbox" defaultChecked={m.acc} className="rounded text-blue-600" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input type="checkbox" defaultChecked={m.view} className="rounded text-blue-600" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
