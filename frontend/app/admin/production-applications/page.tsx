"use client"
import { useState, useMemo } from "react"
import Link from "next/link"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { MOCK_PROD_APPS } from "@/lib/mock/admin"
import { CheckCircle, XCircle, AlertTriangle, Clock, FileCheck, Eye } from "lucide-react"

const statusCfg: Record<string, { label: string; variant: "success" | "error" | "warning" | "info" | "default" }> = {
  pending_review: { label: "Pending Review", variant: "warning" },
  under_review: { label: "Under Review", variant: "info" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "error" },
  info_requested: { label: "Info Requested", variant: "warning" },
}

export default function ProdAppsPage() {
  const [statusFilter, setStatusFilter] = useState("")

  const filtered = useMemo(() => {
    return statusFilter ? MOCK_PROD_APPS.filter((a) => a.status === statusFilter) : MOCK_PROD_APPS
  }, [statusFilter])

  const pending = MOCK_PROD_APPS.filter((a) => a.status === "pending_review" || a.status === "under_review").length
  const approved = MOCK_PROD_APPS.filter((a) => a.status === "approved").length
  const rejected = MOCK_PROD_APPS.filter((a) => a.status === "rejected").length

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Production Applications" }]}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Production Access Applications</h1>
          <p className="text-sm text-gray-500 mt-0.5">Review and approve developer production access requests</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <Clock className="w-5 h-5 text-amber-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-amber-700">{pending}</p>
          <p className="text-xs text-gray-600">Pending</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <CheckCircle className="w-5 h-5 text-green-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-green-700">{approved}</p>
          <p className="text-xs text-gray-600">Approved</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <XCircle className="w-5 h-5 text-red-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-red-700">{rejected}</p>
          <p className="text-xs text-gray-600">Rejected</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-56"
          options={[{ value: "", label: "All Statuses" }, { value: "pending_review", label: "Pending Review" }, { value: "under_review", label: "Under Review" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }]} />
      </div>

      <div className="space-y-3">
        {filtered.map((app) => {
          const cfg = statusCfg[app.status]
          const allDocs = app.documents.every((d) => d.uploaded)
          return (
            <Link key={app.id} href={`/admin/production-applications/${app.id}`}
              className="block bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                    <FileCheck className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900">{app.orgName}</p>
                      <Badge variant={cfg.variant} dot>{cfg.label}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">Ref: {app.reference} · {app.integrationType} · Submitted {app.submittedAt}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs">
                      <span className={app.testSuccessRate >= 95 ? "text-green-600" : "text-amber-600"}>{app.testCallCount} calls · {app.testSuccessRate}% success</span>
                      <span className={allDocs ? "text-green-600" : "text-red-600"}>{allDocs ? "All docs uploaded" : "Missing documents"}</span>
                      <span>{app.staticIps.length} IPs</span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  {(app.status === "pending_review" || app.status === "under_review") && (
                    <div className="flex gap-2">
                      <Button size="xs" variant="success">Approve</Button>
                      <Button size="xs" variant="outline">Review</Button>
                    </div>
                  )}
                  {app.status === "approved" && <CheckCircle className="w-5 h-5 text-green-500" />}
                  {app.status === "rejected" && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </AdminLayout>
  )
}
