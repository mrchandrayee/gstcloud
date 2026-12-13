"use client"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { WorkspaceTopbar } from "../workspace-topbar"
import { DeveloperSidebar } from "./sidebar"
import { cn } from "@/lib/utils"
import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"

export function DeveloperLayout({ children, breadcrumbs }: { children: React.ReactNode; breadcrumbs?: { label: string; href?: string }[] }) {
  const { isAuthenticated, isHydrated, activeWorkspace, canAccess, sidebarOpen, setLastVisitedPath } = useWorkspaceStore()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (isHydrated && !isAuthenticated) { router.replace("/auth/login"); return }
    if (isHydrated && isAuthenticated && !canAccess("developer")) { router.replace("/workspace-select"); return }
    if (isHydrated && isAuthenticated && activeWorkspace?.workspaceType !== "developer") { router.replace("/workspace-select"); return }
  }, [isAuthenticated, isHydrated, activeWorkspace, canAccess, router])

  useEffect(() => {
    if (pathname) setLastVisitedPath(pathname)
  }, [pathname, setLastVisitedPath])

  if (!isHydrated || !isAuthenticated || activeWorkspace?.workspaceType !== "developer") return null

  return (
    <div className="min-h-screen bg-gray-50">
      <WorkspaceTopbar breadcrumbs={breadcrumbs} />
      <DeveloperSidebar />
      <main className={cn("pt-16 transition-all duration-200", sidebarOpen ? "sm:pl-60" : "pl-0")}>
        <div className="p-4 sm:p-6 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
