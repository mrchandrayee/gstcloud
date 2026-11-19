"use client"
import { cn } from "@/lib/utils"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceSwitcher } from "../workspace-switcher"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, Key, FlaskConical, Terminal, ScrollText,
  Webhook, BookOpen, Rocket, Settings, Zap, CreditCard,
  Users, BarChart3, Code2, TestTube,
} from "lucide-react"

const navGroups = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/developer/dashboard", icon: LayoutDashboard },
      { label: "Analytics", href: "/developer/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "API Access",
    items: [
      { label: "Credentials", href: "/developer/credentials", icon: Key },
      { label: "API Playground", href: "/developer/playground", icon: Terminal },
      { label: "Request Logs", href: "/developer/logs", icon: ScrollText },
      { label: "Webhooks", href: "/developer/webhooks", icon: Webhook },
    ],
  },
  {
    title: "Sandbox",
    items: [
      { label: "Sandbox Overview", href: "/developer/sandbox", icon: FlaskConical },
      { label: "Test GSTINs", href: "/developer/sandbox/gstins", icon: TestTube },
    ],
  },
  {
    title: "Production",
    items: [
      { label: "Apply / Status", href: "/developer/production", icon: Rocket },
    ],
  },
  {
    title: "Developer Resources",
    items: [
      { label: "API Documentation", href: "/developer/docs", icon: BookOpen },
      { label: "SDKs & Code", href: "/developer/sdks", icon: Code2 },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Team", href: "/developer/settings/team", icon: Users },
      { label: "Settings", href: "/developer/settings", icon: Settings },
      { label: "Billing", href: "/developer/settings/billing", icon: CreditCard },
    ],
  },
]

export function DeveloperSidebar() {
  const pathname = usePathname()
  const { sidebarOpen, activeWorkspace } = useWorkspaceStore()

  if (!sidebarOpen) return null

  const env = activeWorkspace?.environment ?? "sandbox"
  const org = activeWorkspace?.organization
  const irnUsed = org?.irnUsed ?? 0
  const irnLimit = org?.irnLimit ?? 100
  const irnPct = Math.round((irnUsed / irnLimit) * 100)

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-60 bg-white border-r border-gray-200 hidden sm:flex flex-col z-30">
      <div className="p-3 border-b border-gray-100">
        <WorkspaceSwitcher />
        <div className={cn(
          "mt-2 mx-1 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-semibold cursor-default",
          env === "sandbox" ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
        )}>
          <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", env === "sandbox" ? "bg-amber-500" : "bg-green-500")} />
          {env === "sandbox" ? "Sandbox Environment" : "Production Environment"}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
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

      <div className="p-3 border-t border-gray-100 space-y-2">
        {irnPct >= 80 && (
          <div className="px-3 py-2.5 bg-amber-50 rounded-lg">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-amber-700 font-medium">API Quota</span>
              <span className="text-amber-600">{irnUsed.toLocaleString("en-IN")}/{irnLimit.toLocaleString("en-IN")}</span>
            </div>
            <div className="w-full bg-amber-200 rounded-full h-1.5">
              <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${Math.min(irnPct, 100)}%` }} />
            </div>
          </div>
        )}
        <div className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-xs font-semibold text-gray-700">
              {org?.plan === "growth" ? "Growth" : org?.plan ?? "Free"} Plan
            </span>
          </div>
          <Link href="/pricing" className="text-xs text-blue-600 hover:text-blue-700 font-medium">Upgrade</Link>
        </div>
      </div>
    </aside>
  )
}
