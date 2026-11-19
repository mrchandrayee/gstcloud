"use client"
import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { AdminLayout } from "@/components/layout/admin/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Modal, ConfirmDialog } from "@/components/ui/modal"
import { Alert } from "@/components/feedback/alert"
import { useToast } from "@/components/ui/toast"
import { MOCK_PROD_APPS } from "@/lib/mock/admin"
import {
  ArrowLeft, CheckCircle, XCircle, FileText, Download,
  Network, User, Mail, Phone, Activity, AlertTriangle,
} from "lucide-react"

export default function ProdAppDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { success, error: toastError } = useToast()
  const [approveModal, setApproveModal] = useState(false)
  const [rejectModal, setRejectModal] = useState(false)
  const [infoModal, setInfoModal] = useState(false)
  const [remarks, setRemarks] = useState("")
  const [actionLoading, setActionLoading] = useState(false)

  const app = MOCK_PROD_APPS.find((a) => a.id === id)

  if (!app) {
    return (<AdminLayout><div className="text-center py-16"><p className="text-gray-500">Application not found.</p><Button variant="outline" size="sm" className="mt-4" onClick={() => router.push("/admin/production-applications")}>Back</Button></div></AdminLayout>)
  }

  const handleAction = async (action: string) => {
    setActionLoading(true); await new Promise((r) => setTimeout(r, 1000))
    setActionLoading(false)
    setApproveModal(false); setRejectModal(false); setInfoModal(false)
    if (action === "approve") success("Application Approved", `${app.orgName} production access approved. (Simulated)`)
    else if (action === "reject") success("Application Rejected", `${app.orgName} production access rejected. (Simulated)`)
    else success("Information Requested", `Additional info requested from ${app.orgName}. (Simulated)`)
  }

  const isResolved = app.status === "approved" || app.status === "rejected"

  return (
    <AdminLayout breadcrumbs={[{ label: "Dashboard", href: "/admin/dashboard" }, { label: "Production Apps", href: "/admin/production-applications" }, { label: app.reference }]}>
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}><ArrowLeft className="w-4 h-4" /></Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{app.orgName}</h1>
          <p className="text-sm text-gray-500">{app.reference} · Submitted {app.submittedAt}</p>
        </div>
        <Badge variant={app.status === "approved" ? "success" : app.status === "rejected" ? "error" : "warning"} className="text-sm px-3 py-1" dot>
          {app.status.replace(/_/g, " ")}
        </Badge>
      </div>

      <Alert variant="info" className="mb-5">All review actions are simulated. No real approval, rejection, or credential issuance occurs in this demo.</Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Organisation */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Organisation Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Organisation", app.orgName], ["GSTIN", app.gstin], ["Integration Type", app.integrationType], ["Submitted", app.submittedAt],
              ].map(([k, v]) => (<div key={k as string} className="flex gap-2"><span className="text-gray-400 w-32 shrink-0">{k}</span><span className="font-medium text-gray-900">{v}</span></div>))}
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">KYC Documents</h3>
            <div className="space-y-2">
              {app.documents.map((doc) => (
                <div key={doc.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {doc.uploaded ? <CheckCircle className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-red-500" />}
                    <span className="text-sm text-gray-900">{doc.name}</span>
                  </div>
                  {doc.uploaded ? <Button size="xs" variant="ghost"><Download className="w-3.5 h-3.5" />View</Button> : <Badge variant="error">Missing</Badge>}
                </div>
              ))}
            </div>
          </div>

          {/* Test Activity */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Sandbox Test Activity</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg text-center"><p className="text-2xl font-bold text-gray-900">{app.testCallCount}</p><p className="text-xs text-gray-500">Total Calls</p></div>
              <div className="p-3 bg-green-50 rounded-lg text-center"><p className="text-2xl font-bold text-green-700">{app.testSuccessRate}%</p><p className="text-xs text-gray-500">Success Rate</p></div>
              <div className="p-3 bg-red-50 rounded-lg text-center"><p className="text-2xl font-bold text-red-700">{100 - app.testSuccessRate}%</p><p className="text-xs text-gray-500">Failure Rate</p></div>
            </div>
          </div>

          {/* SPOC */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Point of Contact (SPOC)</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><p className="text-xs text-gray-400">Primary</p><p className="font-medium text-gray-900">{app.spoc.name}</p></div>
              <div><p className="text-xs text-gray-400">Email</p><p className="font-medium text-gray-900">{app.spoc.email}</p></div>
              <div><p className="text-xs text-gray-400">Mobile</p><p className="font-medium text-gray-900">{app.spoc.mobile}</p></div>
            </div>
            {app.spoc.secondary && (
              <div className="grid grid-cols-3 gap-4 text-sm mt-3 pt-3 border-t border-gray-100">
                <div><p className="text-xs text-gray-400">Secondary</p><p className="font-medium text-gray-900">{app.spoc.secondary.name}</p></div>
                <div><p className="text-xs text-gray-400">Email</p><p className="font-medium text-gray-900">{app.spoc.secondary.email}</p></div>
                <div><p className="text-xs text-gray-400">Mobile</p><p className="font-medium text-gray-900">{app.spoc.secondary.mobile}</p></div>
              </div>
            )}
          </div>

          {/* Static IPs */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Static IP Addresses</h3>
            {app.staticIps.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {app.staticIps.map((ip) => (<code key={ip} className="px-3 py-1.5 bg-gray-100 rounded-lg text-sm font-mono text-gray-700">{ip}</code>))}
              </div>
            ) : <p className="text-sm text-red-500">No static IPs configured</p>}
          </div>
        </div>

        {/* Sidebar — Actions */}
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5 sticky top-20">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Review Actions</h3>
            {!isResolved ? (
              <div className="space-y-2">
                <Button className="w-full" variant="success" onClick={() => setApproveModal(true)}><CheckCircle className="w-4 h-4" />Approve Application</Button>
                <Button className="w-full" variant="danger" onClick={() => setRejectModal(true)}><XCircle className="w-4 h-4" />Reject Application</Button>
                <Button className="w-full" variant="outline" onClick={() => setInfoModal(true)}><AlertTriangle className="w-4 h-4" />Request More Info</Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Alert variant={app.status === "approved" ? "success" : "error"}>
                  <strong>{app.status === "approved" ? "Approved" : "Rejected"}</strong> on {app.reviewedAt}
                  {app.adminRemarks && <p className="mt-1 text-xs">{app.adminRemarks}</p>}
                </Alert>
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-500">
              <div><span className="text-gray-400">Assigned to:</span> <span className="font-medium">{app.assignedTo ?? "Unassigned"}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal open={approveModal} onClose={() => setApproveModal(false)} title="Approve Production Access" size="sm"
        footer={<><Button variant="outline" size="sm" onClick={() => setApproveModal(false)}>Cancel</Button><Button variant="success" size="sm" onClick={() => handleAction("approve")} loading={actionLoading}><CheckCircle className="w-4 h-4" />Confirm Approval</Button></>}>
        <div className="space-y-3">
          <Alert variant="success">This will issue production credentials to {app.orgName}. (Simulated — no real credentials are generated.)</Alert>
          <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} placeholder="Remarks for applicant (optional)…" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </Modal>
      <Modal open={rejectModal} onClose={() => setRejectModal(false)} title="Reject Application" size="sm"
        footer={<><Button variant="outline" size="sm" onClick={() => setRejectModal(false)}>Cancel</Button><Button variant="danger" size="sm" onClick={() => handleAction("reject")} loading={actionLoading}><XCircle className="w-4 h-4" />Confirm Rejection</Button></>}>
        <div className="space-y-3">
          <Alert variant="error">The applicant will be notified. Provide a clear rejection reason.</Alert>
          <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} placeholder="Rejection reason (required)…" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </Modal>
      <Modal open={infoModal} onClose={() => setInfoModal(false)} title="Request More Information" size="sm"
        footer={<><Button variant="outline" size="sm" onClick={() => setInfoModal(false)}>Cancel</Button><Button size="sm" onClick={() => handleAction("info")} loading={actionLoading}>Send Request</Button></>}>
        <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={4} placeholder="What additional information is needed?" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </Modal>
    </AdminLayout>
  )
}
