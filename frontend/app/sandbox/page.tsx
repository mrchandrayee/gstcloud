"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/components/dashboard/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { mockSandboxGstins } from "@/lib/mock-data"
import {
  FlaskConical,
  Key,
  Code,
  FileText,
  Plus,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Terminal,
  ArrowRight,
} from "lucide-react"

export default function SandboxDashboardPage() {
  const [sandboxGstins] = useState(mockSandboxGstins)

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "Sandbox Test Environment" }]} />

        {/* Sandbox Prominent Header Banner */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              <FlaskConical className="w-3.5 h-3.5" /> Sandbox Developer Lab
            </div>
            <h1 className="text-2xl font-bold tracking-tight">GST & E-Invoice Sandbox Simulator</h1>
            <p className="text-xs text-amber-100 max-w-xl">
              Safe testing environment with mock NIC IRP validation, simulated tax calculation, QR code rendering, and dummy GSTIN generation.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <Link href="/sandbox/test-gstins/dummy">
              <Button size="sm" className="bg-white text-amber-900 hover:bg-amber-50 text-xs font-semibold">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Dummy GSTIN
              </Button>
            </Link>
            <Link href="/api-explorer">
              <Button size="sm" variant="outline" className="border-white/40 text-white hover:bg-white/10 text-xs font-semibold">
                <Terminal className="w-3.5 h-3.5 mr-1" /> Open Playground
              </Button>
            </Link>
          </div>
        </div>

        {/* Sandbox Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Test GSTINs Active"
            value={sandboxGstins.length.toString()}
            icon={<FlaskConical className="w-5 h-5 text-amber-600" />}
            subtitle="Dummy & Live test entities"
          />
          <StatCard
            title="Sandbox IRNs Issued"
            value="1,240"
            icon={<FileText className="w-5 h-5 text-blue-600" />}
            subtitle="Simulation records"
          />
          <StatCard
            title="API Calls (Test)"
            value="14,890"
            icon={<Code className="w-5 h-5 text-purple-600" />}
            subtitle="Zero tax liability"
          />
          <StatCard
            title="Sandbox Gateway"
            value="100%"
            icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
            subtitle="Mock NIC IRP Online"
          />
        </div>

        {/* Quick Sandbox Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/sandbox/credentials" className="block p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 transition-colors shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Key className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Sandbox Credentials</h3>
            </div>
            <p className="text-xs text-slate-500">Access sandbox Client ID, Client Secret, and rotate test tokens.</p>
          </Link>

          <Link href="/sandbox/endpoints" className="block p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 transition-colors shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <Code className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Mock Endpoints</h3>
            </div>
            <p className="text-xs text-slate-500">Catalog of authentication, IRN generation, and E-Way bill test paths.</p>
          </Link>

          <Link href="/production" className="block p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 transition-colors shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Production Readiness</h3>
            </div>
            <p className="text-xs text-slate-500">Pass sandbox test checklist to unlock Government production credentials.</p>
          </Link>
        </div>

        {/* Test GSTIN Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Registered Sandbox GSTINs</h3>
              <p className="text-xs text-slate-500">Entities authorized for test e-invoice payload generation</p>
            </div>
            <Link href="/sandbox/test-gstins">
              <Button variant="outline" size="sm" className="text-xs font-semibold">
                Manage All Test GSTINs →
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Test GSTIN</th>
                  <th className="py-3 px-4">Trade Name</th>
                  <th className="py-3 px-4">Test Type</th>
                  <th className="py-3 px-4">IRP Status</th>
                  <th className="py-3 px-4">API Access</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sandboxGstins.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-amber-700">{item.gstin}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.tradeName}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border">
                        {item.testType}
                      </span>
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={item.irpCredentialsStatus} /></td>
                    <td className="py-3 px-4"><StatusBadge status={item.apiAccessStatus} /></td>
                    <td className="py-3 px-4 text-right">
                      <Link href="/api-explorer">
                        <Button variant="outline" size="sm" className="h-7 text-[11px]">
                          Test in API Explorer
                        </Button>
                      </Link>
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
