"use client"
import { useWorkspaceStore, MOCK_CLIENTS } from "@/lib/workspace-store"
import { Bell, Menu, Search, HelpCircle, ChevronDown, LogOut, Settings, User, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface TopbarProps {
  breadcrumbs?: { label: string; href?: string }[]
}

export function WorkspaceTopbar({ breadcrumbs }: TopbarProps) {
  const router = useRouter()
  const { user, activeWorkspace, logout, clearActiveClient } = useWorkspaceStore()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const { toggleSidebar } = useWorkspaceStore()

  const wsType = activeWorkspace?.workspaceType
  const isDevWorkspace = wsType === "developer"
  const isAccountant = wsType === "accountant"
  const isAdmin = wsType === "admin"
  const env = activeWorkspace?.environment ?? "sandbox"

  const initials = user?.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "U"

  const handleLogout = () => {
    logout()
    router.push("/auth/login")
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 flex items-center px-4 gap-4">
      {/* Sidebar toggle */}
      <button
        onClick={toggleSidebar}
        className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors shrink-0"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="hidden md:flex items-center gap-1.5 text-sm flex-1 min-w-0">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1.5 min-w-0">
              {i > 0 && <span className="text-gray-300">/</span>}
              {crumb.href && i < breadcrumbs.length - 1 ? (
                <Link href={crumb.href} className="text-gray-500 hover:text-gray-900 truncate transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-gray-900 font-medium truncate">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}

      <div className="flex-1" />

      {/* Accountant: active client indicator */}
      {isAccountant && activeWorkspace?.activeClientId && (
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-sm">
          <span className="text-amber-700 font-medium">
            {activeWorkspace.activeClientName}
          </span>
          <button
            onClick={clearActiveClient}
            className="text-amber-500 hover:text-amber-700 transition-colors"
            title="Exit client context"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Developer: environment badge */}
      {isDevWorkspace && (
        <button
          onClick={() => {
            const nextEnv = env === "sandbox" ? "production" : "sandbox"
            if (nextEnv === "production") {
              if (confirm("Switch to Production environment?\n\nAll API calls will affect real GSTN records.")) {
                useWorkspaceStore.getState().setEnvironment(nextEnv)
              }
            } else {
              useWorkspaceStore.getState().setEnvironment(nextEnv)
            }
          }}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wide border transition-colors",
            env === "sandbox"
              ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
              : "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
          )}
        >
          <span className={cn("w-1.5 h-1.5 rounded-full", env === "sandbox" ? "bg-amber-500" : "bg-green-500")} />
          {env}
        </button>
      )}

      {/* Admin: label */}
      {isAdmin && (
        <span className="hidden sm:block text-xs font-semibold text-slate-500 uppercase tracking-widest">
          Platform Admin
        </span>
      )}

      {/* Search */}
      <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
        <Search className="w-4.5 h-4.5" />
      </button>

      {/* Help */}
      <Link
        href="#"
        className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
      >
        <HelpCircle className="w-4.5 h-4.5" />
      </Link>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => { setNotifOpen(!notifOpen); setUserMenuOpen(false) }}
          className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
              <Link href="/notifications" className="text-xs text-blue-600 hover:text-blue-700" onClick={() => setNotifOpen(false)}>
                View all
              </Link>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {[
                { type: "success", title: "IRN Generated", msg: "Invoice INV/2024/001 registered", time: "2m ago", workspace: "Business" },
                { type: "warning", title: "Credentials Expiring", msg: "Sandbox key expires in 7 days", time: "1h ago", workspace: "Developer" },
                { type: "info", title: "Client Added", msg: "Metro Retail Ltd successfully added", time: "3h ago", workspace: "Accountant" },
              ].map((n, i) => (
                <div key={i} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0",
                      n.type === "success" ? "bg-green-500" : n.type === "warning" ? "bg-amber-500" : "bg-blue-500"
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{n.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{n.msg}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400">{n.time}</span>
                        <span className="text-xs text-gray-300">·</span>
                        <span className="text-xs text-gray-400">{n.workspace}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => { setUserMenuOpen(!userMenuOpen); setNotifOpen(false) }}
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="w-8 h-8 bg-[#1E3A5F] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initials}
          </div>
          <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-24 truncate">
            {user?.name?.split(" ")[0]}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </button>

        {userMenuOpen && (
          <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <div className="p-1.5">
              <Link
                href="/account/profile"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <User className="w-4 h-4 text-gray-400" />
                My Profile
              </Link>
              <Link
                href="#"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Settings className="w-4 h-4 text-gray-400" />
                Settings
              </Link>
              <div className="my-1 border-t border-gray-100" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
