"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceSwitcher } from "../workspace-switcher"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, FileText, FileMinus, FilePlus, FileX,
  Building2, Truck, BarChart3, Settings, Zap,
  Users, CreditCard, Building, Landmark,
} from "lucide-react"

const navGroups = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/business/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Invoicing",
    items: [
      { label: "Sales Invoices", href: "/business/invoices", icon: FileText },
      { label: "Credit Notes", href: "/business/invoices?type=credit_note", icon: FileMinus },
      { label: "Debit Notes", href: "/business/invoices?type=debit_note", icon: FilePlus },
      { label: "E-Way Bills", href: "/business/eway-bills", icon: Truck },
    ],
  },
  {
    title: "Tax Management",
    items: [
      { label: "Bank-to-GST Returns", href: "/returns/bank-to-gst", icon: Landmark },
      { label: "My GSTINs", href: "/business/gstins", icon: Building2 },
    ],
  },
  {
    title: "Reports",
    items: [
      { label: "Reports", href: "/business/reports", icon: BarChart3 },
    ],
  },
  {
    title: "Organisation",
    items: [
      { label: "Team Members", href: "/business/settings/team", icon: Users },
      { label: "Settings", href: "/business/settings", icon: Settings },
    ],
  },
]

export function BusinessSidebar() {
  const pathname = usePathname()
  const { sidebarOpen, activeWorkspace } = useWorkspaceStore()

  if (!sidebarOpen) return null

  const org = activeWorkspace?.organization
  const irnUsed = org?.irnUsed ?? 0
  const irnLimit = org?.irnLimit ?? 100
  const irnPct = Math.round((irnUsed / irnLimit) * 100)
  const isNearLimit = irnPct >= 80

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-60 bg-white border-r border-gray-200 hidden sm:flex flex-col z-30">
      <div className="p-3 border-b border-gray-100">
        <WorkspaceSwitcher />
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = item.href.includes("?")
                  ? pathname === "/business/invoices" && new URLSearchParams(item.href.split("?")[1]).get("type") === new URLSearchParams(typeof window !== "undefined" ? window.location.search : "").get("type")
                  : pathname === item.href || pathname?.startsWith(item.href + "/")
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    )}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100 space-y-2">
        {isNearLimit && (
          <div className="px-3 py-2.5 bg-amber-50 rounded-lg">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-amber-700 font-medium">IRN Quota</span>
              <span className="text-amber-600">{irnUsed.toLocaleString("en-IN")}/{irnLimit.toLocaleString("en-IN")}</span>
            </div>
            <div className="w-full bg-amber-200 rounded-full h-1.5">
              <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${Math.min(irnPct, 100)}%` }} />
            </div>
          </div>
        )}
        <Link href="/business/settings/billing"
          className={cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
            pathname?.startsWith("/business/settings/billing") ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"
          )}>
          <CreditCard className="w-4 h-4" />
          Billing & Plan
        </Link>
        <div className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-xs font-semibold text-gray-700">
              {org?.plan === "growth" ? "Growth" : org?.plan === "enterprise" ? "Enterprise" : org?.plan === "starter" ? "Starter" : "Free"} Plan
            </span>
          </div>
          {org?.plan !== "enterprise" && (
            <Link href="/pricing" className="text-xs text-blue-600 hover:text-blue-700 font-medium">Upgrade</Link>
          )}
        </div>
      </div>
    </aside>
  )
}
