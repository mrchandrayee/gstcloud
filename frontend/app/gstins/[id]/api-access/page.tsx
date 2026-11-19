"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { OTPInput } from "@/components/ui/otp-input"
import { StatusBadge } from "@/components/ui/status-badge"
import { useToast } from "@/components/ui/toast"
import { mockGstins } from "@/lib/mock-data"
import {
  Key,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  RefreshCw,
  ExternalLink,
} from "lucide-react"

export default function GSTINApiAccessPage() {
  const params = useParams()
  const { toast, success, error: toastError, warning, info } = useToast()
  const gstinId = (params?.id as string) || "1"
  const gstin = mockGstins.find((g) => g.id === gstinId) || mockGstins[0]

  const [apiEnabled, setApiEnabled] = useState(true)
  const [selectedDuration, setSelectedDuration] = useState("30 Days")
  const [selectedGSP, setSelectedGSP] = useState("IRIS Business Services Limited")
  const [selectedASP, setSelectedASP] = useState("IAPFSAI Enterprise ASP Gateway")
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false)
  const [otp, setOtp] = useState("")

  const gspOptions = [
    { name: "IRIS Business Services Limited", asps: ["IAPFSAI Enterprise ASP Gateway", "IRIS Onyx Core", "Custom ASP Engine"] },
    { name: "NSDL e-Governance Infrastructure Limited", asps: ["NSDL ASP Direct", "TaxCloud Connect", "Enterprise Bridge"] },
    { name: "Cygnet Infotech Private Limited", asps: ["Cygnet TaxTech ASP", "Cygnet ERP Plug"] },
    { name: "WeP Solutions Ltd", asps: ["WeP Digital ASP", "WeP Retail Connect"] },
    { name: "Vay Network Services Private Limited", asps: ["Vay ASP Router"] },
    { name: "Alankit Limited", asps: ["Alankit GST ASP Suite"] },
  ]

  const currentAsps = gspOptions.find((g) => g.name === selectedGSP)?.asps || []

  const [accessHistory, setAccessHistory] = useState([
    {
      id: 1,
      gsp: "IRIS Business Services Limited",
      asp: "IAPFSAI Enterprise ASP Gateway",
      duration: "30 Days",
      status: "active",
      startDate: "2025-01-15",
      expiryDate: "2025-02-14",
    },
    {
      id: 2,
      gsp: "NSDL e-Governance Infrastructure Limited",
      asp: "NSDL ASP Direct",
      duration: "30 Days",
      status: "inactive",
      startDate: "2024-12-10",
      expiryDate: "2025-01-09",
    },
  ])

  const handleConfirmAccess = () => {
    setIsOtpModalOpen(false)
    toast("success", "API Access Activated", `Authorized ${selectedGSP} for ${gstin.gstin}.`)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "GSTINs", href: "/gstins" },
            { label: gstin.gstin, href: `/gstins/${gstin.id}` },
            { label: "API Access & GSP Authorization" },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Manage GSP / ASP API Access</h1>
            <p className="text-xs text-slate-500 mt-1">
              Configure government-authorized GSP pathways and proxy durations for <span className="font-mono font-bold text-slate-800">{gstin.gstin}</span>.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Master API Gateway:</span>
            <button
              onClick={() => {
                setApiEnabled(!apiEnabled)
                toast("info", apiEnabled ? "API Access Suspended" : "API Access Enabled")
              }}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                apiEnabled ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
              }`}
            >
              {apiEnabled ? "ENABLED" : "DISABLED"}
            </button>
          </div>
        </div>

        {/* Informational UX Banner */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Government Compliance Note:</p>
            <p className="mt-0.5 text-blue-800">
              Selecting a GSP/ASP combination does not itself activate API access. In accordance with GSTN rules, access is only authorized after signatory confirmation and 2FA OTP verification.
            </p>
          </div>
        </div>

        {/* Configuration Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Configure New GSP Authorization</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Authorized GSP Partner *
              </label>
              <select
                value={selectedGSP}
                onChange={(e) => {
                  setSelectedGSP(e.target.value)
                  const asps = gspOptions.find((g) => g.name === e.target.value)?.asps || []
                  if (asps.length > 0) setSelectedASP(asps[0])
                }}
                className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
              >
                {gspOptions.map((g) => (
                  <option key={g.name} value={g.name}>{g.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Selected ASP Engine *
              </label>
              <select
                value={selectedASP}
                onChange={(e) => setSelectedASP(e.target.value)}
                className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
              >
                {currentAsps.map((asp) => (
                  <option key={asp} value={asp}>{asp}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Access Token Duration *
              </label>
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
              >
                <option value="7 Days">7 Days</option>
                <option value="15 Days">15 Days</option>
                <option value="30 Days">30 Days (Standard)</option>
                <option value="Custom">Custom Duration</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              onClick={() => setIsOtpModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5"
            >
              Verify OTP & Authorize GSP Combination
            </Button>
          </div>
        </div>

        {/* Access History Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Authorization & Access History</h3>
            <p className="text-xs text-slate-500">Historical record of GSP token bindings for this GSTIN</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">GSP Provider</th>
                  <th className="py-3 px-4">ASP Pipeline</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Start Date</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accessHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-400">{item.id}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{item.gsp}</td>
                    <td className="py-3 px-4 text-slate-600">{item.asp}</td>
                    <td className="py-3 px-4 font-medium text-slate-700">{item.duration}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono">{item.startDate}</td>
                    <td className="py-3 px-4 text-slate-500 font-mono">{item.expiryDate}</td>
                    <td className="py-3 px-4 text-right">
                      {item.status === "active" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setAccessHistory(accessHistory.map((a) => a.id === item.id ? { ...a, status: "inactive" } : a))
                            toast("info", "Authorization Revoked")
                          }}
                          className="h-7 text-[11px] text-red-600 hover:text-red-700"
                        >
                          Revoke
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsOtpModalOpen(true)}
                          className="h-7 text-[11px] text-blue-600"
                        >
                          Re-activate
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* OTP Confirmation Modal */}
        <Modal
          open={isOtpModalOpen}
          onClose={() => setIsOtpModalOpen(false)}
          title="Signatory OTP Confirmation Required"
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              To bind <span className="font-semibold text-slate-900">{selectedGSP}</span> to <span className="font-mono font-bold text-blue-600">{gstin.gstin}</span>, please enter the 6-digit OTP sent to authorized signatory ({gstin.mobile}).
            </p>

            <div className="py-3">
              <OTPInput length={6} onComplete={(v) => setOtp(v)} />
              <p className="text-center text-[11px] text-slate-400 mt-2">Test OTP: Enter any 6 digits (e.g. 123456)</p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsOtpModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" className="bg-blue-600 text-white font-semibold" onClick={handleConfirmAccess}>
                Verify & Activate Access
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
