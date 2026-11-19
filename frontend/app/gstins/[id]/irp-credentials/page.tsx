"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { mockGstins } from "@/lib/mock-data"
import { Key, Eye, EyeOff, CheckCircle2, ShieldCheck, AlertCircle, ArrowLeft } from "lucide-react"

export default function IRPCredentialsPage() {
  const params = useParams()
  const { toast, success, error: toastError, warning, info } = useToast()
  const gstinId = (params?.id as string) || "1"
  const gstin = mockGstins.find((g) => g.id === gstinId) || mockGstins[0]

  const [username, setUsername] = useState("ACME_IRP_USER_01")
  const [password, setPassword] = useState("••••••••••••")
  const [confirmPassword, setConfirmPassword] = useState("••••••••••••")
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState<"verified" | "configured" | "not_configured" | "failed">("verified")
  const [testing, setTesting] = useState(false)

  const handleTestConnection = () => {
    setTesting(true)
    setTimeout(() => {
      setTesting(false)
      setStatus("verified")
      toast("success", "IRP Connection Verified", "Successfully authenticated against Government NIC IRP portal.")
    }, 1000)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast("success", "IRP Credentials Saved", "Credentials encrypted with AES-256 and stored.")
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "GSTINs", href: "/gstins" },
            { label: gstin.gstin, href: `/gstins/${gstin.id}` },
            { label: "IRP Credentials" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Government IRP Portal Credentials</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure direct NIC/IRP user credentials created on <span className="font-semibold text-slate-700">einvoice1.gst.gov.in</span> for {gstin.gstin}.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              {status.toUpperCase()}
            </span>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                IRP API Username *
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. USER_IRP_API"
                className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
              />
              <p className="text-[11px] text-slate-400 mt-1">Username registered under API User on the e-invoice portal.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  IRP API Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-3 pr-10 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Passwords are never stored in plaintext. They are encrypted using Hardware Security Module (HSM) keys for authenticating e-invoice payload signing.
              </span>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={testing}
                onClick={handleTestConnection}
                className="text-xs font-semibold"
              >
                {testing ? "Testing Ping to NIC..." : "Test Connection"}
              </Button>

              <div className="flex gap-2">
                <Link href={`/gstins/${gstin.id}`}>
                  <Button variant="outline" size="sm" className="text-xs">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" size="sm" className="bg-blue-600 text-white text-xs font-semibold px-5">
                  Save Credentials
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
