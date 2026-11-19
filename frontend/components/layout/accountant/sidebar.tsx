"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore, MOCK_CLIENTS } from "@/lib/workspace-store"
import { WorkspaceSwitcher } from "../workspace-switcher"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, Users, Calendar, BarChart3,
  Settings, ChevronLeft, Building2, FileText, Truck, Zap,
  FileCheck, Shield,
} from "lucide-react"

export function AccountantSidebar() {
  const pathname = usePathname()
  const { sidebarOpen, activeWorkspace, clearActiveClient } = useWorkspaceStore()

  if (!sidebarOpen) return null

  const hasActiveClient = !!activeWorkspace?.activeClientId
  const clientId = activeWorkspace?.activeClientId
  const clientName = activeWorkspace?.activeClientName

  // Client-context nav
  if (hasActiveClient && clientId) {
    const clientBase = `/accountant/clients/${clientId}`
    const clientItems = [
      { label: "Client Overview", href: clientBase, icon: LayoutDashboard, exact: true },
      { label: "GSTINs", href: `${clientBase}/gstins`, icon: Building2 },
      { label: "Invoices", href: `${clientBase}/invoices`, icon: FileText },
      { label: "E-Way Bills", href: `${clientBase}/eway-bills`, icon: Truck },
      { label: "Reports", href: `${clientBase}/reports`, icon: BarChart3 },
      { label: "Client Settings", href: `${clientBase}/settings`, icon: Settings },
    ]

    return (
      <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-60 bg-white border-r border-gray-200 hidden sm:flex flex-col z-30">
        {/* Back to all clients */}
        <div className="p-3 border-b border-gray-100">
          <button
            onClick={clearActiveClient}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 w-full transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            All Clients
          </button>
          <div className="mt-2 px-3 py-2 bg-amber-50 rounded-lg">
            <p className="text-xs text-amber-600 font-medium uppercase tracking-wide">Working on</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">{clientName}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {clientItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname?.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </aside>
    )
  }

  // Firm-level nav
  const firmItems = [
    { group: "Overview", items: [
      { label: "Dashboard", href: "/accountant/dashboard", icon: LayoutDashboard },
    ]},
    { group: "Clients", items: [
      { label: "All Clients", href: "/accountant/clients", icon: Users },
    ]},
    { group: "Work", items: [
      { label: "Filing Calendar", href: "/accountant/filings", icon: Calendar },
      { label: "Reconciliation", href: "/accountant/reconciliation", icon: FileCheck },
      { label: "Consolidated Reports", href: "/accountant/reports", icon: BarChart3 },
    ]},
    { group: "Firm", items: [
      { label: "Audit Log", href: "/accountant/audit", icon: Shield },
      { label: "Settings", href: "/accountant/settings", icon: Settings },
    ]},
  ]

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-60 bg-white border-r border-gray-200 hidden sm:flex flex-col z-30">
      <div className="p-3 border-b border-gray-100">
        <WorkspaceSwitcher />
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {firmItems.map((section) => (
          <div key={section.group}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
              {section.group}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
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

      <div className="p-3 border-t border-gray-100 space-y-1">
        <Link
          href="/accountant/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
            pathname?.startsWith("/accountant/settings") ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"
          )}
        >
          <Settings className="w-4 h-4" />
          Firm Settings
        </Link>
        <div className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-xs font-semibold text-gray-700">Growth Plan</span>
          </div>
          <Link href="/pricing" className="text-xs text-blue-600 hover:text-blue-700 font-medium">Upgrade</Link>
        </div>
      </div>
    </aside>
  )
}
