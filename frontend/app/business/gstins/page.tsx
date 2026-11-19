"use client"
import { useState } from "react"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Modal } from "@/components/ui/modal"
import { EmptyState } from "@/components/ui/empty-state"
import { Alert } from "@/components/feedback/alert"
import { MOCK_GSTINS } from "@/lib/mock/business"
import { BusinessGSTIN } from "@/types/business"
import {
  Plus, Building2, CheckCircle, AlertTriangle,
  Settings, Eye, XCircle, RefreshCw,
} from "lucide-react"
import { useToast } from "@/components/ui/toast"

const statusCfg = {
  active:      { label: "Active",          variant: "success" as const, icon: CheckCircle,   color: "text-green-600" },
  pending_otp: { label: "Pending OTP",     variant: "warning" as const, icon: AlertTriangle, color: "text-amber-600" },
  inactive:    { label: "Inactive",        variant: "default" as const, icon: XCircle,       color: "text-gray-500"  },
  suspended:   { label: "Suspended",       variant: "error"   as const, icon: XCircle,       color: "text-red-600"   },
}

export default function GSTINsPage() {
  const { success } = useToast()
  const [otpModal, setOtpModal] = useState<BusinessGSTIN | null>(null)
  const [otp, setOtp] = useState("")
  const [verifying, setVerifying] = useState(false)

  const handleVerifyOtp = async () => {
    setVerifying(true)
    await new Promise((r) => setTimeout(r, 1200))
    setVerifying(false)
    setOtpModal(null)
    success("GSTIN Verified", `${otpModal?.gstin} is now active.`)
  }

  const pending = MOCK_GSTINS.filter((g) => g.status === "pending_otp")
  const active = MOCK_GSTINS.filter((g) => g.status === "active")

  return (
    <BusinessLayout breadcrumbs={[{ label: "Dashboard", href: "/business/dashboard" }, { label: "My GSTINs" }]}>
      <PageHeader
        title="My GSTINs"
        subtitle="Manage your company's GST Identification Numbers"
        actions={
          <Button asChild size="sm">
            <Link href="/business/gstins/add">
              <Plus className="w-4 h-4" />
              Add GSTIN
            </Link>
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{MOCK_GSTINS.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total GSTINs</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{active.length}</p>
          <p className="text-xs text-gray-500 mt-1">Active</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-amber-600">{pending.length}</p>
          <p className="text-xs text-gray-500 mt-1">Pending Verification</p>
        </div>
      </div>

      {/* Attention */}
      {pending.length > 0 && (
        <Alert variant="warning" className="mb-5">
          <strong>{pending.length} GSTIN{pending.length > 1 ? "s" : ""} pending OTP verification.</strong>{" "}
          Verify to start generating invoices.
        </Alert>
      )}

      {/* GSTIN cards */}
      {MOCK_GSTINS.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No GSTINs added yet"
          description="Add your company's GSTIN to start generating e-invoices."
          action={<Button asChild><Link href="/business/gstins/add"><Plus className="w-4 h-4" />Add GSTIN</Link></Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MOCK_GSTINS.map((gstin) => {
            const cfg = statusCfg[gstin.status]
            const StatusIcon = cfg.icon
            return (
              <div key={gstin.id} className={`bg-white border-2 rounded-2xl shadow-sm overflow-hidden ${gstin.status === "pending_otp" ? "border-amber-200" : "border-gray-200"}`}>
                {/* Header */}
                <div className="flex items-start justify-between p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                      <Building2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{gstin.tradeName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{gstin.legalName}</p>
                      <p className="text-sm font-mono text-blue-600 mt-1.5 font-semibold">{gstin.gstin}</p>
                    </div>
                  </div>
                  <Badge variant={cfg.variant} dot>{cfg.label}</Badge>
                </div>

                {/* Details */}
                <div className="px-5 pb-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">State</p>
                    <p className="font-medium text-gray-700">{gstin.state} ({gstin.stateCode})</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Type</p>
                    <p className="font-medium text-gray-700">{gstin.registrationType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">IRP Credentials</p>
                    <p className="font-medium text-gray-700">
                      {gstin.irpCredentials?.configured ? "Configured ✓" : "Not configured"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">API Access</p>
                    <p className="font-medium text-gray-700">{gstin.apiAccess ? `Enabled · ${gstin.gspName ?? ""}` : "Disabled"}</p>
                  </div>
                  {gstin.lastActivity && (
                    <div>
                      <p className="text-xs text-gray-400">Last Activity</p>
                      <p className="font-medium text-gray-700">{gstin.lastActivity}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center gap-2">
                  {gstin.status === "pending_otp" ? (
                    <Button size="sm" onClick={() => setOtpModal(gstin)}>
                      <RefreshCw className="w-3.5 h-3.5" />
                      Verify OTP
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/business/gstins/${gstin.id}`}>
                        <Eye className="w-3.5 h-3.5" />
                        View Details
                      </Link>
                    </Button>
                  )}
                  <Button size="sm" variant="ghost">
                    <Settings className="w-3.5 h-3.5" />
                    Configure
                  </Button>
                </div>
              </div>
            )
          })}

          {/* Add GSTIN card */}
          <Link
            href="/business/gstins/add"
            className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-blue-300 hover:bg-blue-50 transition-all group min-h-48"
          >
            <div className="w-12 h-12 bg-gray-100 group-hover:bg-blue-100 rounded-xl flex items-center justify-center mb-3 transition-colors">
              <Plus className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
            </div>
            <p className="font-semibold text-gray-500 group-hover:text-blue-700 transition-colors">Add GSTIN</p>
            <p className="text-xs text-gray-400 mt-1">Branch or additional registration</p>
          </Link>
        </div>
      )}

      {/* OTP Modal */}
      <Modal
        open={!!otpModal}
        onClose={() => setOtpModal(null)}
        title="Verify GSTIN"
        description={`Enter the OTP sent to the authorized signatory for ${otpModal?.gstin}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setOtpModal(null)}>Cancel</Button>
            <Button size="sm" onClick={handleVerifyOtp} loading={verifying}>Verify GSTIN</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Alert variant="info" icon>
            An OTP has been sent to the registered email and mobile of the authorized signatory for {otpModal?.gstin}.
          </Alert>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Enter 6-digit OTP</label>
            <div className="flex gap-2">
              {[0,1,2,3,4,5].map((i) => (
                <input key={i} type="text" maxLength={1} inputMode="numeric"
                  className="w-10 h-12 text-center text-lg font-semibold border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none"
                  value={otp[i] ?? ""}
                  onChange={(e) => {
                    const newOtp = otp.split("")
                    newOtp[i] = e.target.value
                    setOtp(newOtp.join(""))
                  }}
                />
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">Enter any 6 digits for the demo</p>
          </div>
        </div>
      </Modal>
    </BusinessLayout>
  )
}
