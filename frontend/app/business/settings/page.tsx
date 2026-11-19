"use client"
import Link from "next/link"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import {
  Building2, Users, CreditCard, Bell, Shield,
  ChevronRight,
} from "lucide-react"

const sections = [
  {
    icon: Building2,
    title: "Company Profile",
    desc: "Update your company name, address, PAN, and other registration details.",
    href: "/business/settings/company",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Users,
    title: "Team Members",
    desc: "Manage who has access to your workspace and what they can do.",
    href: "/business/settings/team",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: CreditCard,
    title: "Billing & Plan",
    desc: "View your current plan, usage, invoices and upgrade options.",
    href: "/business/settings/billing",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Shield,
    title: "Roles & Permissions",
    desc: "Control what each role can see and do in your workspace.",
    href: "/business/settings/roles",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Bell,
    title: "Notifications",
    desc: "Configure email and in-app alerts for invoices, GSTINs and billing.",
    href: "#",
    color: "bg-red-50 text-red-600",
  },
]

export default function BusinessSettingsPage() {
  return (
    <BusinessLayout breadcrumbs={[
      { label: "Dashboard", href: "/business/dashboard" },
      { label: "Settings" },
    ]}>
      <PageHeader
        title="Settings"
        subtitle="Manage your company workspace, team and billing"
      />

      <div className="max-w-2xl space-y-3">
        {sections.map((s) => (
          <Link
            key={s.title}
            href={s.href}
            className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all group"
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                {s.title}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{s.desc}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors shrink-0" />
          </Link>
        ))}
      </div>
    </BusinessLayout>
  )
}
