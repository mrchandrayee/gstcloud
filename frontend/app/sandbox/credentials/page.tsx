"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"
import { Key, Eye, EyeOff, Copy, RefreshCw, ShieldAlert, CheckCircle2 } from "lucide-react"

export default function SandboxCredentialsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [showSecret, setShowSecret] = useState(false)
  const [clientId] = useState("iapfsai_sbx_cl_49201948510293")
  const [clientSecret, setClientSecret] = useState("sbx_sec_7a9fbc9102834710abcf9810239481")
  const [portalId] = useState("ORG_PORTAL_SANDBOX_771")
  const [isRegenerateOpen, setIsRegenerateOpen] = useState(false)
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast("success", "Copied", `${label} copied to clipboard.`)
  }

  const handleRegenerate = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      const newSecret = "sbx_sec_" + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2)
      setClientSecret(newSecret)
      setIsRegenerateOpen(false)
      toast("success", "New Secret Generated", "Make sure to update your sandbox API headers.")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "Sandbox", href: "/sandbox" },
            { label: "API Credentials" },
          ]}
        />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sandbox API Credentials</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Environment keys for authenticating against IAPFSAI Sandbox GST endpoints.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-md text-xs font-bold uppercase">
            Sandbox Tier
          </span>
        </div>

        {/* Credentials Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Sandbox Client ID
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={clientId}
                  className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(clientId, "Client ID")}
                  className="shrink-0 text-xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Sandbox Client Secret
              </label>
              <div className="flex items-center gap-2">
                <input
                  type={showSecret ? "text" : "password"}
                  readOnly
                  value={clientSecret}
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
                  onClick={() => copyToClipboard(clientSecret, "Client Secret")}
                  className="shrink-0 text-xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Portal Identification ID
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={portalId}
                  className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(portalId, "Portal ID")}
                  className="shrink-0 text-xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border rounded-xl divide-y text-xs text-slate-600">
            <div className="py-2 flex justify-between">
              <span>Status:</span>
              <span className="font-semibold text-emerald-600">Active & Operational</span>
            </div>
            <div className="py-2 flex justify-between">
              <span>Created Date:</span>
              <span className="font-mono text-slate-700">Jan 10, 2025</span>
            </div>
            <div className="py-2 flex justify-between">
              <span>Last Regenerated:</span>
              <span className="font-mono text-slate-700">Jan 15, 2025</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
            <Link href="/api-explorer">
              <Button variant="outline" size="sm" className="text-xs">
                Test in API Playground →
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRegenerateOpen(true)}
              className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Regenerate Sandbox Secret
            </Button>
          </div>
        </div>

        {/* Regenerate Secret Modal */}
        <Modal
          open={isRegenerateOpen}
          onClose={() => setIsRegenerateOpen(false)}
          title="Regenerate Sandbox Client Secret"
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              Generating a new sandbox secret will invalidate the previous key immediately. Enter the 6-digit confirmation OTP.
            </p>
            <div className="py-2">
              <OTPInput length={6} onComplete={(v) => setOtp(v)} />
              <p className="text-center text-[11px] text-slate-400 mt-2">Test OTP: Enter any 6 digits (e.g. 123456)</p>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsRegenerateOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={loading}
                onClick={handleRegenerate}
              >
                {loading ? "Generating..." : "Confirm & Rotate"}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
