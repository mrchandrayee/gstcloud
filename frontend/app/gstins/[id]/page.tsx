"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Modal } from "@/components/ui/modal"
import { useToast } from "@/components/ui/toast"
import { mockGstins, mockInvoices, mockApiLogs } from "@/lib/mock-data"
import {
  Building2,
  Key,
  ShieldCheck,
  FileText,
  Activity,
  Settings,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Lock,
} from "lucide-react"

export default function GSTINDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { toast, success, error: toastError, warning, info } = useToast()
  const gstinId = id || "1"

  const gstin = mockGstins.find((g) => g.id === gstinId) || mockGstins[0]
  const [showSecret, setShowSecret] = useState(false)
  const [isRegenerateModalOpen, setIsRegenerateModalOpen] = useState(false)
  const [apiAccessEnabled, setApiAccessEnabled] = useState(true)

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast("success", "Copied", `${label} copied to clipboard.`)
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "GSTIN Management", href: "/gstins" },
            { label: gstin.gstin },
          ]}
        />

        {/* GSTIN Entity Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-bold font-mono tracking-tight text-slate-900">{gstin.gstin}</h1>
                  <StatusBadge status={gstin.status} />
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded border uppercase ${
                      gstin.environment === "sandbox"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    {gstin.environment}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-800 mt-1">{gstin.tradeName}</p>
                <p className="text-xs text-slate-500">{gstin.legalName} · {gstin.state} (Code: {gstin.stateCode})</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link href={`/gstins/${gstin.id}/api-access`}>
                <Button size="sm" variant="outline" className="text-xs font-semibold text-blue-600">
                  <Key className="w-3.5 h-3.5 mr-1.5" /> Manage GSP Access
                </Button>
              </Link>
              <Link href="/invoices/create">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
                  Generate E-Invoice
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 6 Tabs Container */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-white border border-slate-200 p-1 rounded-xl">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="invoices">E-Invoices ({mockInvoices.length})</TabsTrigger>
            <TabsTrigger value="activity">API Activity</TabsTrigger>
            <TabsTrigger value="credentials">Credentials & Secrets</TabsTrigger>
            <TabsTrigger value="access">GSP / ASP Access</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* TAB 1: OVERVIEW */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Government Registry Information</h3>
                <div className="divide-y divide-slate-100 text-xs">
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Legal Name:</span>
                    <span className="font-semibold text-slate-800">{gstin.legalName}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Trade Name:</span>
                    <span className="font-semibold text-slate-800">{gstin.tradeName}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">PAN Number:</span>
                    <span className="font-mono font-bold text-slate-800">{gstin.pan}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Registration Date:</span>
                    <span className="text-slate-800">{gstin.registrationDate}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Taxpayer Type:</span>
                    <span className="text-slate-800">{gstin.taxpayerType}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Registered Address:</span>
                    <span className="text-slate-800 text-right max-w-xs">{gstin.address}, PIN {gstin.pincode}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Signatory & API Gateway Status</h3>
                <div className="divide-y divide-slate-100 text-xs">
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Signatory Email:</span>
                    <span className="text-slate-800 font-medium">{gstin.email}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Signatory Mobile:</span>
                    <span className="text-slate-800 font-medium">+91 {gstin.mobile}</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">IRP Connection Status:</span>
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Authorized & Online
                    </span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Authorized GSP:</span>
                    <span className="text-slate-800 font-medium">IRIS Business Services Ltd</span>
                  </div>
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-500">Last Successful Sync:</span>
                    <span className="font-mono text-slate-600">Today at 10:30 AM</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link href={`/gstins/${gstin.id}/irp-credentials`}>
                    <Button variant="outline" size="sm" className="w-full text-xs font-semibold">
                      Configure IRP Direct Credentials
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: INVOICES */}
          <TabsContent value="invoices">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">E-Invoices for {gstin.gstin}</h3>
                  <p className="text-xs text-slate-500">All registered IRNs generated under this GSTIN</p>
                </div>
                <Link href="/invoices/create">
                  <Button size="sm" className="bg-blue-600 text-white text-xs font-semibold">
                    + New Invoice
                  </Button>
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-semibold">
                      <th className="py-3 px-4">Invoice #</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">IRN Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mockInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono font-semibold text-blue-600">{inv.invoiceNumber}</td>
                        <td className="py-3 px-4 font-medium text-slate-800">{inv.buyerName}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900">₹{inv.totalAmount.toLocaleString("en-IN")}</td>
                        <td className="py-3 px-4"><StatusBadge status={inv.status} /></td>
                        <td className="py-3 px-4 text-right">
                          <Link href={`/invoices/${inv.id}`}>
                            <Button variant="outline" size="sm" className="h-7 text-[11px]">View</Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* TAB 3: API ACTIVITY */}
          <TabsContent value="activity">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Live API Traffic & Log Stream</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-semibold">
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Endpoint</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Latency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mockApiLogs.slice(0, 6).map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono text-slate-500">
                          {new Date(log.timestamp).toISOString().slice(11,19)}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-800">
                          <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-blue-600 mr-1">{log.method}</span>
                          {log.endpoint}
                        </td>
                        <td className="py-2.5 px-3"><StatusBadge status={log.status === 200 ? "active" : "failed"} /></td>
                        <td className="py-2.5 px-3 text-right font-mono">{log.responseTime}ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* TAB 4: CREDENTIALS */}
          <TabsContent value="credentials">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900">API Credentials for {gstin.gstin}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Use these credentials in HTTP Authorization headers for this entity.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Client ID</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value="iapfsai_live_cl_89420958104859"
                      className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard("iapfsai_live_cl_89420958104859", "Client ID")}
                      className="shrink-0 text-xs"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Client Secret</label>
                  <div className="flex items-center gap-2">
                    <input
                      type={showSecret ? "text" : "password"}
                      readOnly
                      value="sec_live_9a8fbc892301984abcdef891230491823"
                      className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSecret(!showSecret)}
                      className="shrink-0 text-xs"
                    >
                      {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard("sec_live_9a8fbc892301984abcdef891230491823", "Client Secret")}
                      className="shrink-0 text-xs"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Keep your Client Secret private</p>
                    <p className="mt-0.5 text-amber-800">
                      Never commit secrets into client-side web bundles or public git repos. Rotate secrets immediately if compromised.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRegenerateModalOpen(true)}
                    className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Regenerate Client Secret
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 5: ACCESS */}
          <TabsContent value="access">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">GSP / ASP Gateway Authorization</h3>
                  <p className="text-xs text-slate-500">Government Portal authorized GSP proxy connection status</p>
                </div>
                <Button
                  size="sm"
                  variant={apiAccessEnabled ? "danger" : "primary"}
                  onClick={() => {
                    setApiAccessEnabled(!apiAccessEnabled)
                    toast("info", apiAccessEnabled ? "API Access Disabled" : "API Access Enabled")
                  }}
                  className="text-xs font-semibold"
                >
                  {apiAccessEnabled ? "Disable API Access" : "Enable API Access"}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 border rounded-xl">
                  <p className="text-slate-500 font-medium">Authorized GSP</p>
                  <p className="font-bold text-slate-900 text-sm mt-1">IRIS Business Services Ltd</p>
                  <p className="text-slate-400 mt-1">Govt License: GSP-IRIS-0091</p>
                </div>
                <div className="p-4 bg-slate-50 border rounded-xl">
                  <p className="text-slate-500 font-medium">Session Duration</p>
                  <p className="font-bold text-slate-900 text-sm mt-1">30 Days Active</p>
                  <p className="text-emerald-600 font-semibold mt-1">Valid until Feb 28, 2025</p>
                </div>
                <div className="p-4 bg-slate-50 border rounded-xl">
                  <p className="text-slate-500 font-medium">Consent Status</p>
                  <p className="font-bold text-emerald-700 text-sm mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> OTP Verified
                  </p>
                  <p className="text-slate-400 mt-1">Signatory consent on file</p>
                </div>
              </div>

              <div className="pt-2">
                <Link href={`/gstins/${gstin.id}/api-access`}>
                  <Button variant="outline" size="sm" className="text-xs font-semibold">
                    Configure GSP & Duration Settings →
                  </Button>
                </Link>
              </div>
            </div>
          </TabsContent>

          {/* TAB 6: SETTINGS */}
          <TabsContent value="settings">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4 text-xs">
              <h3 className="text-sm font-bold text-slate-900">Entity Security & Event Webhooks</h3>
              
              <div className="space-y-3 pt-2">
                <label className="flex items-center justify-between p-3 border rounded-xl cursor-pointer hover:bg-slate-50">
                  <div>
                    <p className="font-semibold text-slate-900">Auto-Generate E-Way Bill with IRN</p>
                    <p className="text-slate-500">Automatically trigger E-Way bill if Part-A & Part-B are populated.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="rounded text-blue-600" />
                </label>

                <label className="flex items-center justify-between p-3 border rounded-xl cursor-pointer hover:bg-slate-50">
                  <div>
                    <p className="font-semibold text-slate-900">Webhook Dispatch on Cancellation</p>
                    <p className="text-slate-500">Send instant webhook notification when an IRN is cancelled within 24h.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="rounded text-blue-600" />
                </label>

                <label className="flex items-center justify-between p-3 border rounded-xl cursor-pointer hover:bg-slate-50">
                  <div>
                    <p className="font-semibold text-slate-900">IP Whitelist Enforcement</p>
                    <p className="text-slate-500">Restrict invoice signing API calls strictly to registered static IPs.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="rounded text-blue-600" />
                </label>
              </div>

              <div className="pt-4 flex justify-end">
                <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={() => toast("success", "Settings Saved")}>
                  Save Preferences
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Regenerate Secret Modal */}
        <Modal
          open={isRegenerateModalOpen}
          onClose={() => setIsRegenerateModalOpen(false)}
          title="Regenerate API Client Secret"
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              Regenerating the Client Secret will instantly revoke the existing key. Any ongoing ERP or automated billing scripts will fail until updated.
            </p>
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg">
              This action cannot be undone. Enter the signatory OTP to confirm.
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setIsRegenerateModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setIsRegenerateModalOpen(false)
                  toast("success", "New Secret Generated", "Make sure to copy and deploy your new secret key.")
                }}
              >
                Regenerate Secret
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
