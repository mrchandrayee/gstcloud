"use client"

import { cn } from "@/lib/utils"
import { useAppStore } from "@/lib/store"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FileText,
  Truck,
  Search,
  FlaskConical,
  Rocket,
  BarChart3,
  Users,
  Settings,
  HelpCircle,
  Code,
  Activity,
  Webhook,
  FolderOpen,
  Landmark,
} from "lucide-react"

const navigationGroups = [
  {
    title: "Overview",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "GST & E-Invoice",
    items: [
      { name: "GSTIN Management", href: "/gstins", icon: FolderOpen },
      { name: "Bank-to-GST Returns", href: "/returns/bank-to-gst", icon: Landmark },
      { name: "E-Invoices", href: "/invoices", icon: FileText },
      { name: "IRN Search", href: "/irn-search", icon: Search },
      { name: "E-Way Bills", href: "/eway-bills", icon: Truck },
    ],
  },
  {
    title: "API Integration",
    items: [
      { name: "API Access", href: "/api-access", icon: Code },
      { name: "API Explorer", href: "/api-explorer", icon: Activity },
      { name: "API Logs", href: "/api-logs", icon: Activity },
      { name: "Webhooks", href: "/webhooks", icon: Webhook },
    ],
  },
  {
    title: "Environments",
    items: [
      { name: "Sandbox", href: "/sandbox", icon: FlaskConical },
      { name: "Production", href: "/production", icon: Rocket },
    ],
  },
  {
    title: "Reports & Analytics",
    items: [
      { name: "Analytics", href: "/analytics", icon: BarChart3 },
      { name: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
  {
    title: "Administration",
    items: [
      { name: "Users", href: "/users", icon: Users },
      { name: "Settings", href: "/settings", icon: Settings },
      { name: "Help & Support", href: "/support", icon: HelpCircle },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarOpen } = useAppStore()

  if (!sidebarOpen) return null

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <nav className="p-4 space-y-6">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {group.title}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  )
}
