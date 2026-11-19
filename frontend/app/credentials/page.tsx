"use client"

import { useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Modal } from "@/components/ui/modal"
import { OTPInput } from "@/components/ui/otp-input"
import { useToast } from "@/components/ui/toast"
import { Key, Eye, EyeOff, Copy, RefreshCw, ShieldAlert, CheckCircle2 } from "lucide-react"

export default function UnifiedCredentialsPage() {
  const { toast, success, error: toastError, warning, info } = useToast()
  const [showSandboxSecret, setShowSandboxSecret] = useState(false)
  const [showProdSecret, setShowProdSecret] = useState(false)
  const [isRotateModalOpen, setIsRotateModalOpen] = useState(false)
  const [rotatingEnv, setRotatingEnv] = useState<"sandbox" | "production">("sandbox")
  const [otp, setOtp] = useState("")

  const copy = (val: string, label: string) => {
    navigator.clipboard.writeText(val)
    toast("success", "Copied", `${label} copied to clipboard.`)
  }

  const handleRotate = () => {
    setIsRotateModalOpen(false)
    toast("success", "Keys Rotated", `Successfully generated new credentials for ${rotatingEnv.toUpperCase()}.`)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "API Credentials & Keys" }]} />

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">API Credentials & Keys</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage authentication keys, rotate secrets, and audit credentials across Sandbox and Production.
          </p>
        </div>

        <Tabs defaultValue="sandbox" className="space-y-4">
          <TabsList className="bg-white border border-slate-200 p-1 rounded-xl">
            <TabsTrigger value="sandbox">Sandbox Test Credentials</TabsTrigger>
            <TabsTrigger value="production">Live Production Credentials</TabsTrigger>
          </TabsList>

          {/* SANDBOX TAB */}
          <TabsContent value="sandbox">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Sandbox API Keypair</h2>
                  <p className="text-xs text-slate-500">For mock testing, automated integration tests, and sandbox staging.</p>
                </div>
                <span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-md text-xs font-bold uppercase">
                  Sandbox Active
                </span>
              </div>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Client ID</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value="iapfsai_sbx_cl_49201948510293"
                      className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                    />
                    <Button variant="outline" size="sm" onClick={() => copy("iapfsai_sbx_cl_49201948510293", "Sandbox Client ID")}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Client Secret</label>
                  <div className="flex items-center gap-2">
                    <input
                      type={showSandboxSecret ? "text" : "password"}
                      readOnly
                      value="sbx_sec_7a9fbc9102834710abcf9810239481"
                      className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                    />
                    <Button variant="outline" size="sm" onClick={() => setShowSandboxSecret(!showSandboxSecret)}>
                      {showSandboxSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => copy("sbx_sec_7a9fbc9102834710abcf9810239481", "Sandbox Client Secret")}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setRotatingEnv("sandbox")
                    setIsRotateModalOpen(true)
                  }}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> Rotate Sandbox Keys
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* PRODUCTION TAB */}
          <TabsContent value="production">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Live Production Credentials</h2>
                  <p className="text-xs text-slate-500">Authorized for legally binding e-invoice generation with Government NIC IRP.</p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-xs font-bold uppercase">
                  Production Active
                </span>
              </div>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Production Client ID</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value="iapfsai_prod_cl_99201948510482"
                      className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                    />
                    <Button variant="outline" size="sm" onClick={() => copy("iapfsai_prod_cl_99201948510482", "Production Client ID")}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Production Client Secret</label>
                  <div className="flex items-center gap-2">
                    <input
                      type={showProdSecret ? "text" : "password"}
                      readOnly
                      value="prod_sec_8849102834710abcf9810239481"
                      className="w-full font-mono text-xs bg-slate-50 border rounded-lg px-3 py-2 text-slate-800"
                    />
                    <Button variant="outline" size="sm" onClick={() => setShowProdSecret(!showProdSecret)}>
                      {showProdSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => copy("prod_sec_8849102834710abcf9810239481", "Production Client Secret")}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Production Key Security Policy:</p>
                  <p className="mt-0.5">
                    Production keys must only be invoked from your registered static whitelisted IP addresses. Invocations from unrecognized IPs will be blocked with HTTP 403 Forbidden.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setRotatingEnv("production")
                    setIsRotateModalOpen(true)
                  }}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> Rotate Production Secret
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Rotate Modal */}
        <Modal
          open={isRotateModalOpen}
          onClose={() => setIsRotateModalOpen(false)}
          title={`Rotate ${rotatingEnv.toUpperCase()} Credentials`}
        >
          <div className="p-4 space-y-4 text-xs">
            <p className="text-slate-600">
              Enter the 6-digit authorized signatory OTP to confirm credential key rotation for {rotatingEnv.toUpperCase()}.
            </p>
            <div className="py-2">
              <OTPInput length={6} onComplete={(v) => setOtp(v)} />
              <p className="text-center text-[11px] text-slate-400 mt-2">Test OTP: Enter any 6 digits (e.g. 123456)</p>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setIsRotateModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleRotate}>
                Rotate Secret
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  )
}
