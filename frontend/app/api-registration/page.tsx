"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { Building2, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react"

export default function ApiRegistrationPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [profile, setProfile] = useState<"taxpayer" | "intermediary" | "ecommerce_operator">("taxpayer")
  const [formData, setFormData] = useState({
    gstin: "27AABCU9603R1ZM",
    tradeName: "ACME Tech Solutions",
    email: "developer@acmetech.com",
    mobile: "9876543210",
    displayName: "ACME Cloud Core API",
    integrationCategory: "ASP",
  })
  const [loading, setLoading] = useState(false)

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast("success", "API Profile Registered", "Ready for sandbox and production key issuance.")
      router.push("/sandbox/credentials")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "API Integration", href: "/api-explorer" }, { label: "API Registration" }]} />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">GST API Integration Registration</h1>
              <p className="text-xs text-slate-500">Register API access profile and bind your developer integration category.</p>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            {/* User Type Radio Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-2">
                Operational User Profile *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "taxpayer", title: "Taxpayer" },
                  { id: "intermediary", title: "Intermediary / ASP" },
                  { id: "ecommerce_operator", title: "E-Commerce" },
                ].map((item) => (
                  <label
                    key={item.id}
                    className={`p-3 border rounded-xl text-center cursor-pointer text-xs font-semibold transition-all ${
                      profile === item.id
                        ? "border-blue-600 bg-blue-50/50 text-blue-700 ring-1 ring-blue-600"
                        : "border-slate-200 hover:border-slate-300 text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="profile"
                      checked={profile === item.id}
                      onChange={() => setProfile(item.id as any)}
                      className="hidden"
                    />
                    {item.title}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  15-Digit GSTIN *
                </label>
                <input
                  type="text"
                  required
                  maxLength={15}
                  value={formData.gstin}
                  onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 text-xs font-mono font-bold uppercase border rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Trade Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.tradeName}
                  onChange={(e) => setFormData({ ...formData, tradeName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Developer / Contact Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Integration Display Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Integration Category *
                </label>
                <select
                  value={formData.integrationCategory}
                  onChange={(e) => setFormData({ ...formData, integrationCategory: e.target.value })}
                  className="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-600 bg-white"
                >
                  <option value="ASP">ASP (Application Service Provider)</option>
                  <option value="GSP">GSP Direct Tunnel</option>
                  <option value="ERP">ERP In-house Integration</option>
                  <option value="Others">Other Third-Party Connector</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="text-xs">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading} size="sm" className="bg-blue-600 text-white text-xs font-semibold px-5">
                {loading ? "Registering API..." : "Register & Generate Keys"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
