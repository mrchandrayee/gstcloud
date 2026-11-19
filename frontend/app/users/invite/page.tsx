"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/layout/app-layout"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { Mail, ShieldCheck, ArrowLeft, CheckCircle2 } from "lucide-react"

export default function InviteUserDedicatedPage() {
  const router = useRouter()
  const { toast, success, error: toastError, warning, info } = useToast()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("developer")
  const [loading, setLoading] = useState(false)

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast("success", "Invitation Sent", `Sent invite to ${email}`)
      router.push("/users")
    }, 800)
  }

  return (
    <AppLayout>
      <div className="max-w-xl mx-auto space-y-6">
        <Breadcrumbs items={[{ label: "Users", href: "/users" }, { label: "Invite Team Member" }]} />

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Invite Team Member</h1>
              <p className="text-xs text-slate-500">Provide user credentials to assign platform privileges.</p>
            </div>
          </div>

          <form onSubmit={handleSend} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priyanshu Roy"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Corporate Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="p.roy@company.com"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase mb-1">Assigned Role *</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-white"
              >
                <option value="super_admin">Super Admin (All Permissions)</option>
                <option value="admin">Admin (Manage GSTINs & Users)</option>
                <option value="developer">Developer (API Keys, Playground & Logs)</option>
                <option value="accountant">Accountant (Invoices & Reports)</option>
                <option value="viewer">Viewer (Read-Only)</option>
              </select>
            </div>

            <div className="pt-4 border-t flex justify-between">
              <Link href="/users">
                <Button variant="outline" size="sm">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={loading} size="sm" className="bg-blue-600 text-white font-semibold px-5">
                {loading ? "Sending..." : "Dispatch Invite Link"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
