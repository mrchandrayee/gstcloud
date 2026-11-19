"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/lib/workspace-store"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, Building2, FileCheck, CreditCard,
  Handshake, Settings2, Users, Shield, Server, Settings, LifeBuoy,
} from "lucide-react"

const navGroups = [
  {
    title: "Platform",
    items: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Tenants",
    items: [
      { label: "All Tenants", href: "/admin/tenants", icon: Building2 },
      { label: "Production Apps", href: "/admin/production-applications", icon: FileCheck, badge: 7 },
    ],
  },
  {
    title: "Commerce",
    items: [
      { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
      { label: "Partners", href: "/admin/partners", icon: Handshake },
    ],
  },
  {
    title: "Infrastructure",
    items: [
      { label: "API Configuration", href: "/admin/api-config", icon: Settings2 },
      { label: "System Health", href: "/admin/system", icon: Server },
      { label: "Support Tickets", href: "/admin/tickets", icon: LifeBuoy, badge: 2 },
    ],
  },
  {
    title: "Users & Security",
    items: [
      { label: "Platform Users", href: "/admin/users", icon: Users },
      { label: "Audit Log", href: "/admin/audit-log", icon: Shield },
    ],
  },
  {
    title: "Configuration",
    items: [
      { label: "Platform Settings", href: "/admin/settings", icon: Settings },
    ],
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { sidebarOpen, user } = useWorkspaceStore()

  if (!sidebarOpen) return null

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-60 bg-[#1E3A5F] hidden sm:flex flex-col z-30">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-white/10">
        <p className="text-xs font-semibold text-blue-200 uppercase tracking-widest">Platform Admin</p>
        <p className="text-sm font-bold text-white mt-0.5">IAPFSAI GST Cloud</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold text-blue-300/70 uppercase tracking-widest">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-white/15 text-white"
                        : "text-blue-100/80 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        <Link
          href="/admin/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
            pathname === "/admin/settings" ? "bg-white/15 text-white" : "text-blue-100/80 hover:bg-white/10 hover:text-white"
          )}
        >
          <Settings className="w-4 h-4" />
          Platform Settings
        </Link>
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-blue-200/70">Super Admin</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
