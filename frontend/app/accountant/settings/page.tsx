"use client"
import Link from "next/link"
import { AccountantLayout } from "@/components/layout/accountant/layout"
import { Building2, Users, CreditCard, Shield, Bell, ChevronRight } from "lucide-react"

const sections = [
  { icon: Building2, title: "Firm Profile", desc: "Your CA firm's legal name, address and registration details.", href: "/accountant/settings/firm", color: "bg-blue-50 text-blue-600" },
  { icon: Users, title: "Team Members", desc: "Manage associates and their client assignments.", href: "/accountant/settings/team", color: "bg-purple-50 text-purple-600" },
  { icon: CreditCard, title: "Billing & Plan", desc: "Your firm's subscription, usage and payment history.", href: "/accountant/settings/billing", color: "bg-green-50 text-green-600" },
  { icon: Shield, title: "Security & Access", desc: "Audit logs, session management and access controls.", href: "/accountant/audit", color: "bg-amber-50 text-amber-600" },
  { icon: Bell, title: "Notifications", desc: "Email and in-app alerts for filing deadlines.", href: "#", color: "bg-red-50 text-red-600" },
]

export default function AccountantSettingsPage() {
  return (
    <AccountantLayout breadcrumbs={[{ label: "Dashboard", href: "/accountant/dashboard" }, { label: "Settings" }]}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Firm Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your CA practice workspace</p>
      </div>
      <div className="max-w-2xl space-y-3">
        {sections.map((s) => (
          <Link key={s.title} href={s.href}
            className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">{s.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.desc}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors shrink-0" />
          </Link>
        ))}
      </div>
    </AccountantLayout>
  )
}
