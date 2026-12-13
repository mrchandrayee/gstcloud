"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceMembership, WorkspaceType } from "@/types/workspace"
import { Building2, Users, Code, Shield, LogOut, Clock, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

const wsConfig: Record<WorkspaceType, { icon: React.ElementType; color: string; bgColor: string; borderColor: string; label: string; description: string }> = {
  business:   { icon: Building2, color: "text-blue-600",   bgColor: "bg-blue-50",   borderColor: "border-blue-200",   label: "Business",   description: "Invoicing & GSTIN management" },
  accountant: { icon: Users,     color: "text-green-600",  bgColor: "bg-green-50",  borderColor: "border-green-200",  label: "Accountant", description: "Multi-client CA workspace" },
  developer:  { icon: Code,      color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200", label: "Developer",  description: "API console & integration tools" },
  admin:      { icon: Shield,    color: "text-slate-600",  bgColor: "bg-slate-50",  borderColor: "border-slate-200",  label: "Admin",      description: "Platform administration" },
  partner:    { icon: Building2, color: "text-indigo-600", bgColor: "bg-indigo-50", borderColor: "border-indigo-200", label: "Partner",    description: "Partner & reseller console" },
}

const planLabels: Record<string, string> = {
  free: "Free Plan", starter: "Starter Plan", growth: "Growth Plan", enterprise: "Enterprise",
}

const defaultPaths: Record<WorkspaceType, string> = {
  business: "/business/dashboard",
  accountant: "/accountant/dashboard",
  developer: "/developer/dashboard",
  admin: "/admin/dashboard",
  partner: "/partner/dashboard",
}

export default function WorkspaceSelectPage() {
  const router = useRouter()
  const { isAuthenticated, isHydrated, user, getMemberships, switchWorkspace, logout } = useWorkspaceStore()

  useEffect(() => {
    if (isHydrated && !isAuthenticated) router.replace("/auth/login")
  }, [isAuthenticated, isHydrated, router])

  if (!isHydrated || !isAuthenticated || !user) return null

  const memberships = getMemberships()

  if (memberships.length === 1) {
    const ws = memberships[0].workspaceType
    router.replace(`/${ws}/dashboard`)
    return null
  }

  const handleSelect = (m: WorkspaceMembership) => {
    switchWorkspace(m)
    router.push(m.lastVisitedPath ?? defaultPaths[m.workspaceType])
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-10 h-10 bg-[#1E3A5F] rounded-xl flex items-center justify-center">
              <span className="text-white font-black">IA</span>
            </div>
            <span className="font-bold text-lg text-gray-900">IAPFSAI GST Cloud</span>
          </div>

          {/* User greeting */}
          <div className="inline-flex items-center gap-3 bg-white border border-gray-200 rounded-full px-4 py-2 mb-4">
            <div className="w-7 h-7 bg-[#1E3A5F] rounded-full flex items-center justify-center text-white text-xs font-bold">
              {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700">{user.name}</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome back</h1>
          <p className="text-gray-500 text-sm">Choose a workspace to continue</p>
        </div>

        {/* Workspace cards */}
        <div className="space-y-3 mb-6">
          {memberships.map((m) => {
            const cfg = wsConfig[m.workspaceType]
            if (!cfg) return null

            return (
              <button
                key={m.id}
                onClick={() => handleSelect(m)}
                className={cn(
                  "w-full flex items-center gap-4 p-5 bg-white border-2 rounded-2xl text-left transition-all duration-150",
                  "hover:shadow-md hover:border-blue-300 group",
                  cfg.borderColor
                )}
              >
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", cfg.bgColor)}>
                  <cfg.icon className={cn("w-6 h-6", cfg.color)} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-gray-900">{m.organizationName}</p>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", cfg.bgColor, cfg.color)}>
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{cfg.description}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-gray-400">{planLabels[m.plan]}</span>
                    {m.lastVisitedPath && (
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        Recently visited
                      </span>
                    )}
                  </div>
                </div>

                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 transition-colors shrink-0" />
              </button>
            )
          })}
        </div>

        {/* Create new workspace */}
        <div className="text-center space-y-3">
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            + Create a new workspace
          </button>

          <div className="text-gray-300">·</div>

          <button
            onClick={() => { logout(); router.push("/auth/login") }}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
