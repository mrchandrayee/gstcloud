"use client"
import { useWorkspaceStore, MOCK_ORGANIZATIONS } from "@/lib/workspace-store"
import { WorkspaceMembership, WorkspaceType } from "@/types/workspace"
import { cn } from "@/lib/utils"
import { ChevronDown, Building2, Users, Code, Shield, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

const wsConfig: Record<WorkspaceType, { icon: React.ElementType; color: string; label: string; defaultPath: string }> = {
  business:   { icon: Building2, color: "text-blue-600 bg-blue-50",   label: "Business",   defaultPath: "/business/dashboard" },
  accountant: { icon: Users,     color: "text-green-600 bg-green-50", label: "Accountant", defaultPath: "/accountant/dashboard" },
  developer:  { icon: Code,      color: "text-purple-600 bg-purple-50", label: "Developer", defaultPath: "/developer/dashboard" },
  admin:      { icon: Shield,    color: "text-slate-600 bg-slate-100", label: "Admin",     defaultPath: "/admin/dashboard" },
  partner:    { icon: Building2, color: "text-indigo-600 bg-indigo-50", label: "Partner",  defaultPath: "/partner/dashboard" },
}

const planLabels: Record<string, string> = {
  free: "Free",
  starter: "Starter",
  growth: "Growth",
  enterprise: "Enterprise",
}

export function WorkspaceSwitcher({ collapsed }: { collapsed?: boolean }) {
  const router = useRouter()
  const { activeWorkspace, getMemberships, switchWorkspace } = useWorkspaceStore()
  const [open, setOpen] = useState(false)
  const memberships = getMemberships()

  if (!activeWorkspace) return null

  const current = activeWorkspace.membership
  const cfg = wsConfig[current.workspaceType]
  const Icon = cfg.icon
  const org = MOCK_ORGANIZATIONS[current.organizationId]

  const handleSwitch = (m: WorkspaceMembership) => {
    switchWorkspace(m)
    const targetCfg = wsConfig[m.workspaceType]
    setOpen(false)
    router.push(m.lastVisitedPath ?? targetCfg.defaultPath)
  }

  if (collapsed) {
    return (
      <button
        onClick={() => setOpen(!open)}
        className={cn("w-10 h-10 rounded-xl flex items-center justify-center", cfg.color)}
      >
        <Icon className="w-5 h-5" />
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-100 transition-colors group"
      >
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", cfg.color)}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {current.organizationName}
          </p>
          <p className="text-xs text-gray-500">
            {cfg.label} · {planLabels[current.plan] ?? current.plan}
          </p>
        </div>
        <ChevronDown className={cn("w-4 h-4 text-gray-400 transition-transform shrink-0", open && "rotate-180")} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
            <div className="px-3 py-2 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Switch Workspace</p>
            </div>

            <div className="p-1.5 space-y-0.5">
              {memberships.map((m) => {
                const mcfg = wsConfig[m.workspaceType]
                const MIcon = mcfg.icon
                const isActive = m.id === current.id

                return (
                  <button
                    key={m.id}
                    onClick={() => handleSwitch(m)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors",
                      isActive ? "bg-blue-50" : "hover:bg-gray-50"
                    )}
                  >
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", mcfg.color)}>
                      <MIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium truncate", isActive ? "text-blue-700" : "text-gray-900")}>
                        {m.organizationName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {mcfg.label} · {planLabels[m.plan]}
                      </p>
                    </div>
                    {isActive && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full shrink-0" />
                    )}
                  </button>
                )
              })}
            </div>

            <div className="px-3 py-2 border-t border-gray-100">
              <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
                <Plus className="w-4 h-4" />
                Create new workspace
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
