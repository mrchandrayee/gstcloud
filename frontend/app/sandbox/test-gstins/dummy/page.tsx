"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { FlaskConical, Sparkles, RefreshCw, CheckCircle2 } from "lucide-react"

export default function AddDummyGSTINPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [stateCode, setStateCode] = useState("27")
  const [taxpayerType, setTaxpayerType] = useState("Regular")
  const [tradeName, setTradeName] = useState("Sandbox Mock Retailers Ltd")
  const [username, setUsername] = useState("SANDBOX_USER_01")
  const [password, setPassword] = useState("MockTest@123")
  const [generatedGstin, setGeneratedGstin] = useState("27TESTU9999R1Z5")

  const handleRegenerate = () => {
    const randomPan = "TESTU" + Math.floor(1000 + Math.random() * 9000) + "R"
    setGeneratedGstin(`${stateCode}${randomPan}1Z${Math.floor(Math.random() * 9)}`)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast("success", "Dummy GSTIN Created", `${generatedGstin} added to sandbox workspace.`)
    router.push("/sandbox/test-gstins")
  }

  return (
    <AppLayout>
      <div className="max-w-xl mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: "Sandbox", href: "/sandbox" },
            { label: "Test GSTINs", href: "/sandbox/test-gstins" },
            { label: "Create Dummy GSTIN" },
          ]}
        />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Generate Dummy Sandbox GSTIN</h1>
              <p className="text-xs text-slate-500">Auto-generate a synthetic GSTIN with pre-configured mock credentials.</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-amber-900 uppercase">Auto-Generated Test GSTIN:</span>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="text-xs text-amber-700 hover:text-amber-900 font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Re-roll
                </button>
              </div>
              <p className="font-mono text-xl font-bold text-amber-900 tracking-wider">{generatedGstin}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">State / Province</label>
                <select
                  value={stateCode}
                  onChange={(e) => {
                    setStateCode(e.target.value)
                    setGeneratedGstin(`${e.target.value}${generatedGstin.slice(2)}`)
                  }}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option value="27">Maharashtra (27)</option>
                  <option value="29">Karnataka (29)</option>
                  <option value="07">Delhi (07)</option>
                  <option value="24">Gujarat (24)</option>
                  <option value="33">Tamil Nadu (33)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Taxpayer Type</label>
                <select
                  value={taxpayerType}
                  onChange={(e) => setTaxpayerType(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg bg-white"
                >
                  <option>Regular</option>
                  <option>Composition</option>
                  <option>SEZ Unit</option>
                  <option>ISD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Trade Name *</label>
              <input
                type="text"
                required
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
                className="w-full px-3 py-2 text-xs border rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Mock IRP Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Mock IRP Password</label>
                <input
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-lg font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link href="/sandbox/test-gstins">
                <Button variant="outline" size="sm" className="text-xs">Cancel</Button>
              </Link>
              <Button type="submit" size="sm" className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-5">
                Save Dummy GSTIN
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
