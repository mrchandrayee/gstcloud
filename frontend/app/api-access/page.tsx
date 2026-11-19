"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { mockGstins } from "@/lib/mock-data"
import { Key, ShieldCheck, ChevronRight, CheckCircle2, ArrowRight } from "lucide-react"

export default function GlobalApiAccessPage() {
  const [selectedGstin, setSelectedGstin] = useState(mockGstins[0].id)
  const currentGstin = mockGstins.find((g) => g.id === selectedGstin) || mockGstins[0]

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "API Access Management" }]} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">API Access & GSP Gateway Management</h1>
            <p className="text-sm text-slate-500 mt-1">
              Configure and audit GSP/ASP routing, token lifetimes, and government authorization consents.
            </p>
          </div>

          <Link href={`/gstins/${currentGstin.id}/api-access`}>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
              Configure Selected GSTIN <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>

        {/* GSTIN Selector Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Select Taxpayer Entity</h2>
              <p className="text-xs text-slate-500 mt-0.5">Switch between managed GSTINs to audit active GSP connections.</p>
            </div>

            <div className="w-full sm:w-72">
              <select
                value={selectedGstin}
                onChange={(e) => setSelectedGstin(e.target.value)}
                className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white font-medium"
              >
                {mockGstins.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.gstin} ({g.tradeName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div className="p-4 bg-slate-50 border rounded-xl">
              <p className="text-slate-500 font-medium">Selected Entity</p>
              <p className="font-mono font-bold text-blue-600 text-sm mt-1">{currentGstin.gstin}</p>
              <p className="text-slate-700 mt-0.5">{currentGstin.tradeName}</p>
            </div>
            <div className="p-4 bg-slate-50 border rounded-xl">
              <p className="text-slate-500 font-medium">Active GSP</p>
              <p className="font-bold text-slate-900 text-sm mt-1">IRIS Business Services Ltd</p>
              <p className="text-emerald-600 font-medium mt-0.5">Government GSP Tier-1</p>
            </div>
            <div className="p-4 bg-slate-50 border rounded-xl">
              <p className="text-slate-500 font-medium">Consent Validity</p>
              <p className="font-bold text-slate-900 text-sm mt-1">30 Days Active</p>
              <p className="text-slate-500 mt-0.5">Expires in 26 days</p>
            </div>
            <div className="p-4 bg-slate-50 border rounded-xl">
              <p className="text-slate-500 font-medium">Status</p>
              <div className="mt-1">
                <StatusBadge status={currentGstin.apiStatus} />
              </div>
              <p className="text-slate-400 text-[11px] mt-1">Direct NIC link verified</p>
            </div>
          </div>
        </div>

        {/* GSTIN Access Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">All Organization GSTIN API Statuses</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">GSTIN</th>
                  <th className="py-3 px-4">Trade Name</th>
                  <th className="py-3 px-4">Environment</th>
                  <th className="py-3 px-4">Authorized GSP</th>
                  <th className="py-3 px-4">API Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mockGstins.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">{g.gstin}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{g.tradeName}</td>
                    <td className="py-3 px-4 uppercase font-semibold text-[11px] text-slate-600">{g.environment}</td>
                    <td className="py-3 px-4 text-slate-700">IRIS Business Services Ltd</td>
                    <td className="py-3 px-4"><StatusBadge status={g.apiStatus} /></td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/gstins/${g.id}/api-access`}>
                        <Button variant="outline" size="sm" className="h-7 text-[11px]">
                          Configure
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
